## Documentation

You can see below the API reference of this module.

### `ownerRepo(input)` <sup><small><kbd>function</kbd></small></sup>

Parses the input string as `owner[/repo]`.

#### Params
- **String** `input`: The input string in the `owner[/repo]` format.

#### Return
- **Object** An object contaning the following fields:

 - `owner` (String): The repository owner.
 - `repo` (String): The repository name.
 - `full_name` (String): The full name (in the `owner[/repo]` format).
 - `stringify` (Function): Stringifies the parsed object.

### `validate(input, options)` <sup><small><kbd>function</kbd></small></sup>

Checks, using the GitHub API, if the owner (and the repository, if provided) exists on GitHub.

#### Params
- **String** `input`: The input string in the `owner[/repo]` format.
- **Object** `options`: An optional object containing:

 - `token` (String): A GitHub access token (useful to avoid rate limits and to access private repositories).
 - `host` (String): The API host (default: `api.github.com`).

#### Return
- **Promise** A promise resolving with `true` if the owner/repository exists and `false` otherwise. It is rejected for other errors (e.g. network errors or rate limits).

