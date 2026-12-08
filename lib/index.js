"use strict";

const ownerRepoStringify = require("owner-repo-stringify")
    , https = require("https")
    ;

/**
 * ownerRepo
 * Parses the input string as `owner[/repo]`.
 *
 * @name ownerRepo
 * @function
 * @param {String} input The input string in the `owner[/repo]` format.
 * @return {Object} An object contaning the following fields:
 *
 *  - `owner` (String): The repository owner.
 *  - `repo` (String): The repository name.
 *  - `full_name` (String): The full name (in the `owner[/repo]` format).
 *  - `stringify` (Function): Stringifies the parsed object.
 *
 */
module.exports = function ownerRepo(input) {

    if (typeof input !== "string") {
        throw new TypeError("The input value should be a string.");
    }

    let splits = input.split("/")
      , owner = null
      , repo = null
      ;

    if (splits.length > 1) {
        owner = splits[0];
        repo = splits[1];
    } else {
        owner = input;
        repo = null;
    };

    return {
        stringify: function (o, r) {
            o && (this.owner = o);
            r && (this.repo = r);
            return ownerRepoStringify(this.owner, this.repo);
        }
      , repo: repo
      , owner: owner
      , full_name: ownerRepoStringify(owner, repo)
    };
};

/**
 * validate
 * Checks, using the GitHub API, if the owner (and the repository, if
 * provided) exists on GitHub.
 *
 * @name validate
 * @function
 * @param {String} input The input string in the `owner[/repo]` format.
 * @param {Object} options An optional object containing:
 *
 *  - `token` (String): A GitHub access token (useful to avoid rate limits and to access private repositories).
 *  - `host` (String): The API host (default: `api.github.com`).
 *
 * @return {Promise} A promise resolving with `true` if the owner/repository exists and `false` otherwise. It is rejected for other errors (e.g. network errors or rate limits).
 */
module.exports.validate = function validate(input, options) {
    options = options || {};

    let parsed = null;
    try {
        parsed = module.exports(input);
    } catch (e) {
        return Promise.reject(e);
    }

    if (!parsed.owner) {
        return Promise.resolve(false);
    }

    let path = parsed.repo
          ? `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`
          : `/users/${encodeURIComponent(parsed.owner)}`
      , headers = {
            "User-Agent": "owner-repo"
          , "Accept": "application/vnd.github+json"
        }
      ;

    if (options.token) {
        headers.Authorization = `token ${options.token}`;
    }

    return new Promise((resolve, reject) => {
        const req = https.get({
            host: options.host || "api.github.com"
          , path: path
          , headers: headers
        }, res => {
            res.resume();
            if (res.statusCode === 200) {
                return resolve(true);
            }
            if (res.statusCode === 404) {
                return resolve(false);
            }
            const err = new Error(`GitHub API responded with status code ${res.statusCode}.`);
            err.statusCode = res.statusCode;
            reject(err);
        });
        req.on("error", reject);
    });
};
