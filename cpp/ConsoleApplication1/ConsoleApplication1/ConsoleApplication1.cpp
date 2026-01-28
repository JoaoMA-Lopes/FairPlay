// ConsoleApplication1.cpp : Este arquivo contém a função 'main'. A execução do programa começa e termina ali.
//


#define CURL_STATICLIB
#include <iostream>
#include <string>
#include <vector>
#include "Userdatabase.h"
#include "Gamesdatabase.h"
#include "Gamessql.h"
#include <curl/curl.h>
#include "C:/Users/joao/Desktop/C++ LIBS/nlohmann JSON library/json.hpp"
#include "Curlstuff.h"
#include "Games.h"
#include "Usersql.h"
#include "Weighting.h"
#include <cstdlib>

// This is the ConsoleApplication1 cpp file

void rungamescraping(const std::string& APIkey, CURL* curl, mysqlx::Session& sess)
{
	Gamesdatabase gd;
	gd.fetchappdetails(APIkey, curl, true);

	const auto& games = gd.getCollectedGames(); // small getter, see below
	for (const Game& g : games) {
		try {
			sess.startTransaction();
			upsertgame(sess, g.appid, g.name, g.developers, g.publishers);
			insertgenres(sess, g.appid, g.genres);
			inserttags(sess, g.appid, g.tags);
			sess.commit();

			std::cout << "Stored " << g.appid << " | " << g.name
				<< " | dev: " << g.developers
				<< " | pub: " << g.publishers
				<< " | genres: " << g.genres.size()
				<< " | tags: " << g.tags.size() << "\n";
		}
		catch (const std::exception& e) {
			sess.rollback();
			std::cerr << "DB error on " << g.appid << ": " << e.what() << "\n";
		}
	}

	std::cout << "Number of games to print: " << gd.Gamesandtheirinfo.size() << "\n";

	for (const Game& game : gd.Gamesandtheirinfo)
	{
		game.Printgameinfo();
	}
}

void runuserscraping(const std::string& APIkey, CURL* curl, mysqlx::Session sess)
{
	
}

int main(int argc, char** argv)
{
    curl_init_once();

    // Load config (try env var first, then several relative locations)
    nlohmann::json cfg;
    std::vector<std::string> tried;
    auto tryLoad = [&](const std::string& p) -> bool {
        tried.push_back(p);
        try {
            std::ifstream f(p);
            if (!f.good()) return false;
            cfg = nlohmann::json::parse(f, nullptr, true);
            return true;
        } catch (...) { return false; }
    };

    std::string envCfgStr;
#ifdef _WIN32
    {
        char* buf = nullptr; size_t len = 0;
        if (_dupenv_s(&buf, &len, "INDIELENS_CONFIG") == 0 && buf) {
            envCfgStr.assign(buf);
            free(buf);
        }
    }
#else
    if (const char* p = std::getenv("INDIELENS_CONFIG")) envCfgStr = p;
#endif
    bool loaded = false;
    if (!envCfgStr.empty()) {
        loaded = tryLoad(envCfgStr);
    }
    if (!loaded) loaded = tryLoad("config.json");
    if (!loaded) loaded = tryLoad("..\\config.json");
    if (!loaded) loaded = tryLoad("..\\..\\config.json");
    if (!loaded) loaded = tryLoad("..\\..\\..\\config.json");

    if (!loaded) {
        std::cerr << "Failed to read config.json. Tried:" << std::endl;
        for (const auto& p : tried) std::cerr << "  - " << p << std::endl;
        std::cerr << "You can set INDIELENS_CONFIG to an absolute path." << std::endl;
        return 1;
    }

    const std::string dbHost = cfg["mysql"].value("host", "127.0.0.1");
    const int dbPort = cfg["mysql"].value("port", 33060);
    const std::string dbUser = cfg["mysql"].value("user", "root");
    const std::string dbPass = cfg["mysql"].value("password", "");
    const std::string dbSchema = cfg["mysql"].value("schema", "steam_data");
    const std::string APIkey = cfg.value("steamApiKey", "");

    if (APIkey.empty()) {
        std::cerr << "steamApiKey missing in config.json\n";
        return 1;
    }

    mysqlx::Session sess(dbHost, dbPort, dbUser, dbPass);
    sess.sql("USE " + dbSchema).execute();
    auto row = sess.sql("SELECT DATABASE()").execute().fetchOne();
    std::cout << "DB = " << row[0].get<std::string>() << "\n";

    // initializing CURL stuff
    curl_global_init(CURL_GLOBAL_DEFAULT);

	// Get version information
	curl_version_info_data* version_info = curl_version_info(CURLVERSION_NOW);
	std::cout << "libcurl version: " << version_info->version << std::endl;

    CURL* curl = Initializecurl();
	if (!curl) {
		std::cerr << "Failed to initialize CURL" << std::endl;
		return 1;
	}

    // CLI non-interactive modes
    if (argc > 1) {
        std::string cmd = argv[1];
        if (cmd == "--ingest") {
            if (argc < 3) {
                std::cerr << "Usage: indielens --ingest <steamId64>\n";
                return 2;
            }
            uint64_t steamid = std::strtoull(argv[2], nullptr, 10);
            try {
                User u = loadUserFromSteamId(curl, APIkey, steamid);
                ingestone(sess, curl, APIkey, u);
                nlohmann::json out = {
                    {"status","ok"},
                    {"steamid", std::to_string(steamid)},
                    {"games", u.gamesowned.size()}
                };
                std::cout << out.dump() << "\n";
                curl_easy_cleanup(curl);
                curl_global_cleanup();
                return 0;
            }
            catch (const std::exception& e) {
                nlohmann::json out = {{"status","error"},{"message", e.what()}};
                std::cout << out.dump() << "\n";
                curl_easy_cleanup(curl);
                curl_global_cleanup();
                return 1;
            }
        }
        else if (cmd == "--rate") {
            if (argc < 5) {
                std::cerr << "Usage: indielens --rate <steamId64> <appid> <rawRating(0-100)>\n";
                return 2;
            }
            uint64_t steamid = std::strtoull(argv[2], nullptr, 10);
            int appid = std::atoi(argv[3]);
            int raw = std::atoi(argv[4]);
            try {
                User u = loadUserFromSteamId(curl, APIkey, steamid);

                // locate target user game
                const Usergame* target = nullptr;
                for (const auto& ug : u.gamesowned) if (ug.appid == appid) { target = &ug; break; }
                if (!target) {
                    nlohmann::json out = {{"status","error"},{"message","appid not in user's library"}};
                    std::cout << out.dump() << "\n";
                    curl_easy_cleanup(curl);
                    curl_global_cleanup();
                    return 1;
                }

                double profile = profilematchcalc(sess, steamid, u, *target);
                double engagement = engagementcalc(sess, steamid, u, *target);
                double penalty = soft_penalty_aph(sess, u, *target);
                double weight = std::min(1.0, std::max(0.0, profile * engagement * penalty));
                double finalScore = raw * weight;

                nlohmann::json out = {
                    {"status","ok"},
                    {"steamid", std::to_string(steamid)},
                    {"appid", appid},
                    {"raw", raw},
                    {"breakdown", {
                        {"profileMatch", profile},
                        {"engagement", engagement},
                        {"penaltyAPH", penalty},
                        {"weight", weight}
                    }},
                    {"finalScore", finalScore}
                };
                std::cout << out.dump() << "\n";
                curl_easy_cleanup(curl);
                curl_global_cleanup();
                return 0;
            }
            catch (const std::exception& e) {
                nlohmann::json out = {{"status","error"},{"message", e.what()}};
                std::cout << out.dump() << "\n";
                curl_easy_cleanup(curl);
                curl_global_cleanup();
                return 1;
            }
        }
        else if (cmd == "--owned") {
            if (argc < 3) {
                std::cerr << "Usage: indielens --owned <steamId64>\n";
                return 2;
            }
            uint64_t steamid = std::strtoull(argv[2], nullptr, 10);
            try {
                User u = loadUserFromSteamId(curl, APIkey, steamid);
                nlohmann::json items = nlohmann::json::array();
                for (const auto& ug : u.gamesowned) {
                    int total = static_cast<int>(ug.achievements.size());
                    int unlocked = 0;
                    for (const auto& kv : ug.achievements) if (kv.second.achieved) ++unlocked;
                    double hours = std::max(0, ug.playtime_forever) / 60.0;
                    double achPct = (total > 0) ? (static_cast<double>(unlocked) / static_cast<double>(total)) : 0.0;
                    items.push_back({
                        {"appid", ug.appid},
                        {"name", ug.name},
                        {"hours", hours},
                        {"achievementPct", achPct}
                    });
                }
                nlohmann::json out = {
                    {"status","ok"},
                    {"steamid", std::to_string(steamid)},
                    {"persona", u.persona_name},
                    {"owned", items}
                };
                std::cout << out.dump() << "\n";
                curl_easy_cleanup(curl);
                curl_global_cleanup();
                return 0;
            }
            catch (const std::exception& e) {
                nlohmann::json out = {{"status","error"},{"message", e.what()}};
                std::cout << out.dump() << "\n";
                curl_easy_cleanup(curl);
                curl_global_cleanup();
                return 1;
            }
        }
    }

	// Check if games database is populated
	auto gameCountRes = sess.sql("SELECT COUNT(*) FROM steam_data.games").execute().fetchOne();
	uint64_t gameCount = gameCountRes[0].get<uint64_t>();
	std::cout << "\n=== Steam Database Status ===\n"; // prints database status
	std::cout << "Games in database: " << gameCount << "\n\n"; // prints number of games in gamesdatabase

	if (gameCount == 0) { // if there are no games in the gamesdatabase
		std::cout << "⚠ WARNING: Games database is empty!\n";
		std::cout << "You need to scrape games first before adding users.\n";
		std::cout << "Run game scraping now? (y/n): ";
		char choice;
		std::cin >> choice;
		if (choice == 'y' || choice == 'Y') {
			std::cout << "Scraping all Steam games (this may take a while)...\n";
			rungamescraping(APIkey, curl, sess);
			std::cout << "Game scraping complete!\n\n";
		}
		else {
			std::cout << "Exiting. Please run game scraping before adding users.\n";
			curl_easy_cleanup(curl);
			curl_global_cleanup();
			return 0;
		}
	}
	else {
		std::cout << "✓ Games database is populated\n";
		std::cout << "Update games database? (y/n): "; // to update games database if necessary (later will bautomated between t periods) (uses gamesscraping)
		char choice;
		std::cin >> choice;
		if (choice == 'y' || choice == 'Y') {
			std::cout << "Updating games database...\n";
			rungamescraping(APIkey, curl, sess);
			std::cout << "Update complete!\n\n";
		}
	}

	// Now proceed with user operations
	std::cout << "\n=== User Operations ===\n";
	std::cout << "Sign up (1) or Log in (2)\n";
	int signuporlogin;
	std::cin >> signuporlogin;

	if (signuporlogin == 1)
	{
		User u = createuser(APIkey, curl); // create and ingest user if they are to signu p
		try {
			ingestone(sess, curl, APIkey, u);
		}
		catch (const mysqlx::Error& e) {
			std::cerr << "[MySQLX] " << e.what() << "\n";
		}

		bool wantstorate = true;

		while (wantstorate)
		{
			dotherating(sess, u.steamid, u);

		}
	}
	else if (signuporlogin == 2)
	{
		// Login code to be done
		std::cout << "Login functionality not yet implemented\n";
	}
	

	curl_easy_cleanup(curl);
	curl_global_cleanup();
	return 0;

}