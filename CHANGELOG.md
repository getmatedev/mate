# [0.9.0-beta.5](https://github.com/getmatedev/mate/compare/v0.9.0-beta.4...v0.9.0-beta.5) (2026-12-27)


### Bug Fixes

* **ci:** pin the supported Darwin ARM64 runner ([adac126](https://github.com/getmatedev/mate/commit/adac12673ce159b5dc2c2c36f2c2deb336b9d695))
* **release:** publish from a native beta workflow context ([cf44af3](https://github.com/getmatedev/mate/commit/cf44af32cbfba55c3ca4bd98b8ed6ad1841de1e0))

# [0.9.0-beta.4](https://github.com/getmatedev/mate/compare/v0.9.0-beta.3...v0.9.0-beta.4) (2026-12-27)


### Bug Fixes

* **release:** gate alpha publishing and bind the tested source ([27c4d2f](https://github.com/getmatedev/mate/commit/27c4d2f1e166250685c9677825157d87bc2183a2))

# [0.9.0-beta.3](https://github.com/getmatedev/mate/compare/v0.9.0-beta.2...v0.9.0-beta.3) (2026-12-27)


### Bug Fixes

* **templates:** sync the published canonical starter 0.1.1 ([d1210fd](https://github.com/getmatedev/mate/commit/d1210fd6a2bcbd9378b0e68b52ba11c33c6ddef1))

# [0.9.0-beta.2](https://github.com/getmatedev/mate/compare/v0.9.0-beta.1...v0.9.0-beta.2) (2026-12-27)


### Bug Fixes

* **highlighter:** preserve capture verification failures ([568606a](https://github.com/getmatedev/mate/commit/568606a99f5b56395cf936e35b9bc0daee1f3fdd))

# [0.9.0-beta.1](https://github.com/getmatedev/mate/compare/v0.8.0...v0.9.0-beta.1) (2026-12-23)


### Bug Fixes

* **ci:** install Chromium before the Storybook test gate ([5bea67b](https://github.com/getmatedev/mate/commit/5bea67b734562767f7ac712a1160d16689b20ada))
* **ci:** install the workspace Playwright browser revision ([935085a](https://github.com/getmatedev/mate/commit/935085aad84f4e015ac69f53ced6725cbca51658))
* **ci:** pin supported Linux runners and release authentication ([da634c4](https://github.com/getmatedev/mate/commit/da634c4f5f16761349ea67178fe8fa575c929cc1))
* **compiler:** lower nested template expressions recursively ([89015a9](https://github.com/getmatedev/mate/commit/89015a93b00328a32068df845aa88a946eca79ae))
* **playground:** avoid duplicate and stale preview registrations ([9160742](https://github.com/getmatedev/mate/commit/9160742fcb2c680fd661f5f16a666ce00f00c41b))
* **release:** assemble complete runtime packages before publishing ([aa3b0ad](https://github.com/getmatedev/mate/commit/aa3b0ad498b0fffc58d3fe8219ef98592d5fc586))


### Features

* **release:** add beta policy and public artifact inventory ([64e18fd](https://github.com/getmatedev/mate/commit/64e18fd90955de0fe4b2c47c6500825a48f858a6))
* **templates:** synchronize canonical starter with provenance checks ([1aa9597](https://github.com/getmatedev/mate/commit/1aa9597e9a8ec063338fa83a9a0fd68b98de85ea))

# [0.8.0](https://github.com/getmatedev/mate/compare/v0.7.0...v0.8.0) (2026-06-03)


### Bug Fixes

* **ci:** include tree-sitter wasm in release assets ([c135d8c](https://github.com/getmatedev/mate/commit/c135d8c2921e62492b9e7b22ad72937202c3190d))
* **ci:** pin tree-sitter cli install ([fccbc4c](https://github.com/getmatedev/mate/commit/fccbc4c7dc409e93948d185ca5542397ffcb10ed))
* **ci:** prepare tree-sitter runtime for release ([1b1dc20](https://github.com/getmatedev/mate/commit/1b1dc204f94a9f0ffd2cad9146f1dfaa2939537b))
* **ci:** resolve release artifact paths ([3fe19cf](https://github.com/getmatedev/mate/commit/3fe19cfb7b6d6dcb5406294eb92f932ace477340))
* **ci:** skip stale release workflow runs ([af46cdd](https://github.com/getmatedev/mate/commit/af46cdd33506414250ed7cd7fcb01fed437f470e))
* **ci:** unblock release workflow ([7db9416](https://github.com/getmatedev/mate/commit/7db94164c63fee91dfcf34f85bf85cb7fca1cfd0))
* **ci:** update checkout action ([b149250](https://github.com/getmatedev/mate/commit/b149250f5340940a8390c15b546ca972c7eb8204))
* **compiler:** build wasm runtime in release mode ([6bfebbf](https://github.com/getmatedev/mate/commit/6bfebbf164993e614992982839773959936885ba))
* **compiler:** point rust dependency to grammar package ([3479a25](https://github.com/getmatedev/mate/commit/3479a25da3aba55be8cda424c00293448b3fd9ed))
* **compiler:** prefer native runtime in node ([1ec6017](https://github.com/getmatedev/mate/commit/1ec60173d118bc438a12e5310fc20946e802941c))
* **highlighter:** run tests with bun test ([4faec23](https://github.com/getmatedev/mate/commit/4faec2305da85a51de22c8594c2d65ffd8b509c8))
* **highlighter:** stabilize monaco captures and mustache highlighting ([c4114b1](https://github.com/getmatedev/mate/commit/c4114b1bf0ce565fd1afa6ad8f536fae42dda40c))
* **mate:** sync scaffold template dependency version ([235f05c](https://github.com/getmatedev/mate/commit/235f05c2d13411803de9bac8219f01a612b159e7))
* **skills:** preserve markdown newlines in PR summaries ([59e9a1c](https://github.com/getmatedev/mate/commit/59e9a1cbc1178c1ed20c1794d3ae032c07957c9e))
* **tree-sitter-mate:** fallback runtime entrypoints in build-dist ([0ff62a3](https://github.com/getmatedev/mate/commit/0ff62a3cb99c1a4ef946a2e3ea66fc6be7cbba7e))
* **vscode-mate:** correct sample to valid Mate syntax ([4d7edb5](https://github.com/getmatedev/mate/commit/4d7edb5a647fbf81f794b166687fde8b706e99ed))
* **vscode-mate:** relax VSCode engine requirement ([c42df1e](https://github.com/getmatedev/mate/commit/c42df1edbd71c532fb3e9890f74cfc0bf3e58d64))
* **vscode-mate:** use valid extension name ([605a7c6](https://github.com/getmatedev/mate/commit/605a7c6a7c5cd99a54713e25f06dbfaaf930f4fc))


### Features

* **compiler:** lower mustache for-of blocks ([#59](https://github.com/getmatedev/mate/issues/59)) ([8c65797](https://github.com/getmatedev/mate/commit/8c657976dda69234a214b412bd8b3144279f5d12))
* **compiler:** unify dist runtime and bundled installer ([f7d8035](https://github.com/getmatedev/mate/commit/f7d80359c5fed0c1b42fa21ed5a3e16e94cea606))
* **mate:** make view command self-contained ([#60](https://github.com/getmatedev/mate/issues/60)) ([2957a25](https://github.com/getmatedev/mate/commit/2957a25643d7024836a8fce4e4df61bd8d362790))
* **release:** rename native compiler binary to matec ([9f31f64](https://github.com/getmatedev/mate/commit/9f31f64504472cc918b42d794fb60911c4aae949))
* **skills:** add governance and audit report templates ([dd459ca](https://github.com/getmatedev/mate/commit/dd459ca51042100f9a0de1dc85df8760943b2837))
* **skills:** add mate component auditor skill ([3ec631d](https://github.com/getmatedev/mate/commit/3ec631de8678986e27e5aad6e0020eb1cedd9ab1))
* **skills:** add mate language audit governance workflows ([#66](https://github.com/getmatedev/mate/issues/66)) ([8115517](https://github.com/getmatedev/mate/commit/8115517eb3a61b233fac2df6351bd6404acaa9de))
* **skills:** add mate language foundation skill ([ad25fac](https://github.com/getmatedev/mate/commit/ad25face73d28af226f8cbea091b8a8e107db295))
* **skills:** add mate spec governance skill ([22e3e58](https://github.com/getmatedev/mate/commit/22e3e58fe62601fb2ea6196fe73fbfb633c3572f))
* **skills:** enforce local mate CLI in auditor workflow ([4fa62d5](https://github.com/getmatedev/mate/commit/4fa62d57d21181ecc0c590b973de8fe87ad5729d))
* **tree-sitter:** refactor runtime package and captures api ([ad15a4a](https://github.com/getmatedev/mate/commit/ad15a4a554dbc8d5ff0a2f58c91227dcc50bdf72))
* **vscode-mate:** add baseline TextMate grammar ([c04d666](https://github.com/getmatedev/mate/commit/c04d666c943aac94bd1e40179d55a0c1d073329a))
* **vscode-mate:** add extension and file icons ([494f9ac](https://github.com/getmatedev/mate/commit/494f9ac8a8a9ddeeede0d124605a69f4c91af602))
* **vscode-mate:** align grammar scopes with highlighter semantics ([65d5dc7](https://github.com/getmatedev/mate/commit/65d5dc79851bbb6338e528cf2ab18fb5c645ab58))
* **vscode-mate:** refine extension and file icon assets ([c9ec55e](https://github.com/getmatedev/mate/commit/c9ec55eb4d0b289d02051fddf8c58d5688481245))
* **vscode-mate:** register mate language configuration ([99bde9d](https://github.com/getmatedev/mate/commit/99bde9d9a25721da7c2d9a5f73f656569f607744))
* **vscode-mate:** scaffold extension package entrypoint ([76240e6](https://github.com/getmatedev/mate/commit/76240e67efa60bb3ffeef0bf2c37a5cbb8edc4ef))

# [0.7.0](https://github.com/getmatedev/mate/compare/v0.6.0...v0.7.0) (2026-05-24)


### Bug Fixes

* **ci:** align mate template dependency version ([fea2dc1](https://github.com/getmatedev/mate/commit/fea2dc1d033ee5a16d3c8733ad535c46f010cd69))
* **release:** support alternate tree-sitter wasm artifact path ([318fff4](https://github.com/getmatedev/mate/commit/318fff4d4c160a3c61bdf9cd92e62d71233fcd4b))


### Features

* **release:** add compiler runtime npm dist and matec loader ([c269db8](https://github.com/getmatedev/mate/commit/c269db81ed5e6e0881df7f4e07de4a025289e697))
* **release:** enforce rust-native bins and refresh package docs ([1aa7456](https://github.com/getmatedev/mate/commit/1aa7456bf9d5fa6527cdf0e0cc3b424b810d02db))
* **release:** publish tree-sitter runtime-only npm package ([8c294ae](https://github.com/getmatedev/mate/commit/8c294aea67a865d038261d9582e61ce9fc569a9e))

# [0.6.0](https://github.com/getmatedev/mate/compare/v0.5.0...v0.6.0) (2026-05-24)


### Bug Fixes

* **ci:** force mate binary install in workspace smoke test ([fc01388](https://github.com/getmatedev/mate/commit/fc013889c62c9c4fcb92db1798030766d2eec810))
* **ci:** smoke test js entrypoint without native binary ([fd7caab](https://github.com/getmatedev/mate/commit/fd7caab550ea55ecc2f001fd3fa6f73395ea38c0))
* **ci:** use bundled mate binary in smoke install ([19329a1](https://github.com/getmatedev/mate/commit/19329a1493781308a48e726a3501efdd72e24dd8))
* **mate:** align package versions with release contract ([e3a3d19](https://github.com/getmatedev/mate/commit/e3a3d195e1ab1d57466770ff9d42df75e42a423f))
* **mate:** keep scaffold dependency versions aligned ([264eccf](https://github.com/getmatedev/mate/commit/264eccf4abc6881339a6cf0764df7ae73abe9644))
* **mate:** update template sync check for mate-only deps ([83b3650](https://github.com/getmatedev/mate/commit/83b3650c336f2bee002fce0bfa6951f92d7e3145))


### Features

* **mate:** adopt mate config and split preview flow ([6544564](https://github.com/getmatedev/mate/commit/6544564b5d19462adbfdfc8d4f15316ed050d615))
* **mate:** hide scaffold runtime deps behind mate ([0cb2141](https://github.com/getmatedev/mate/commit/0cb2141cd6bd9f2fc4d44226c90c63de40685ca6))

# [0.5.0](https://github.com/getmatedev/mate/compare/v0.4.0...v0.5.0) (2026-05-24)


### Features

* **mate:** sync scaffold template versions in CI ([1f2bc58](https://github.com/getmatedev/mate/commit/1f2bc584edb580449895c06ede3a9e506abab116))

# [0.4.0](https://github.com/getmatedev/mate/compare/v0.3.1...v0.4.0) (2026-05-23)


### Bug Fixes

* **ci:** update release workflow artifact paths ([0549fb1](https://github.com/getmatedev/mate/commit/0549fb128c8b1a62386b5ff7ac6049b6e609ba58))


### Features

* **installer:** support bundled binaries with remote fallback ([b09dd58](https://github.com/getmatedev/mate/commit/b09dd5832e6764f3f4f4fb71af3aabb782e51640))

## [0.3.1](https://github.com/getmatedev/mate/compare/v0.3.0...v0.3.1) (2026-05-23)


### Reverts

* Revert "test(ci): force failing check for watcher validation" ([ea968b8](https://github.com/getmatedev/mate/commit/ea968b837af69696ee4e8105a154976861fe83ae))
* Revert "test(ci): force mate cli test failure" ([e677090](https://github.com/getmatedev/mate/commit/e677090526704f1e4128d1dde3fd08049cb54777))

# [0.3.0](https://github.com/getmatedev/mate/compare/v0.2.0...v0.3.0) (2026-05-23)


### Bug Fixes

* **ci:** avoid frozen lockfile failure in tests workflow ([2173e6f](https://github.com/getmatedev/mate/commit/2173e6f64ed2d45fe3b877d4f75bc84b535e6388))
* **vite-plugin:** avoid implicit shadow marker injection ([2532a83](https://github.com/getmatedev/mate/commit/2532a838375cb9f901da91adce97c0f0cb264ce2))


### Features

* **shadow:** add component overrides and multi-mode codegen ([0ba3d9d](https://github.com/getmatedev/mate/commit/0ba3d9d6411fb28394f04fa52ab494ad66bb7ddc))
* **shadow:** define shadow mode resolution contract ([3f2b9c8](https://github.com/getmatedev/mate/commit/3f2b9c876cf43742f5cc41646863d90c6c23d888))

# [0.2.0](https://github.com/getmatedev/mate/compare/v0.1.11...v0.2.0) (2026-05-23)


### Bug Fixes

* **ci:** stabilize Storybook and unit test pipeline ([f1064bb](https://github.com/getmatedev/mate/commit/f1064bb05d8d44d04cbac9a00ab87675d4e05249))
* **create:** migrate scaffold to template and stabilize nested component HMR ([d2af9bd](https://github.com/getmatedev/mate/commit/d2af9bd11ac297e01e28c807c0c7055f4411fe3d))
* **create:** use published vite plugin dependency ([e4e5a36](https://github.com/getmatedev/mate/commit/e4e5a368664f3bef540590ad8983bf8d2ed2708a))
* **release:** publish vite plugin package ([841b438](https://github.com/getmatedev/mate/commit/841b4381bd8e2a292de1e5f020dc6838389d819f))
* **ui:** refresh scaffold landing styles ([8e33642](https://github.com/getmatedev/mate/commit/8e33642d3efae3f9924b2139cbfa6d2fee0c41d1))


### Features

* **cli:** add command router and version command ([e247208](https://github.com/getmatedev/mate/commit/e24720846701d9593d2e289af2e8ac03cd8404c2))
* **cli:** add create command scaffold routing ([34e88ba](https://github.com/getmatedev/mate/commit/34e88ba963d1b7c85cc03510b7803d12b1a13983))
* **cli:** add preview command routing and validation ([7790ace](https://github.com/getmatedev/mate/commit/7790aceff8d91a4ec0c6a2f6a37fbb0fcb816e69))
* **cli:** add run watch and vite dev/build routing ([e494fa4](https://github.com/getmatedev/mate/commit/e494fa41815d204c70f61abb884b755f41260b69))
* **cli:** implement developer environment workflow and runtime HMR ([c2e890d](https://github.com/getmatedev/mate/commit/c2e890d6d211c464ca93ceff9f65d95b28eaa3b0))
* **cli:** implement mate run command output flow ([d71d165](https://github.com/getmatedev/mate/commit/d71d165cac6df2eb23fbad9e8126b6cf2d4cc11d))
* **vite:** manage Mate component registration in runtime ([64b5fd9](https://github.com/getmatedev/mate/commit/64b5fd9d3427f4d8f7353b804056a0366b030516))
* **vite:** support HMR patch flow without redefine ([d3d54c0](https://github.com/getmatedev/mate/commit/d3d54c078709a06278304c03f6de85e9385754ad))

## [0.1.11](https://github.com/getmatedev/mate/compare/v0.1.10...v0.1.11) (2026-05-22)


### Bug Fixes

* **vite-plugin:** support named imports and nested HMR updates ([c227dd8](https://github.com/getmatedev/mate/commit/c227dd8aa851458a9046a5814f5e47a5ff0aad10))

## [0.1.10](https://github.com/getmatedev/mate/compare/v0.1.9...v0.1.10) (2026-05-22)


### Bug Fixes

* **release:** publish vite plugin package ([29af2f1](https://github.com/getmatedev/mate/commit/29af2f160914fc1207e6be2d295c35b90fc8edcf))

## [0.1.9](https://github.com/getmatedev/mate/compare/v0.1.8...v0.1.9) (2026-05-21)


### Bug Fixes

* **mate:** resolve wasm url through locateFile hook ([8fc38c5](https://github.com/getmatedev/mate/commit/8fc38c5e2e83f7c1528e1fba3f017f26c4ec988e))

## [0.1.8](https://github.com/getmatedev/mate/compare/v0.1.7...v0.1.8) (2026-05-21)


### Bug Fixes

* **packages:** set english descriptions for npm metadata ([#18](https://github.com/getmatedev/mate/issues/18)) ([a6efa9e](https://github.com/getmatedev/mate/commit/a6efa9eb3341a3aa3d0f93f87d742c3436a3841c))
* **release:** bundle mate runtime artifacts before publish ([5b416cb](https://github.com/getmatedev/mate/commit/5b416cbb12ab4ee360068ac455308f58d114d3d2))
* **release:** support both wasm artifact directory layouts ([a62d968](https://github.com/getmatedev/mate/commit/a62d968e723db14ddd20918cde2307ac7ff50442))

## [0.1.7](https://github.com/getmatedev/mate/compare/v0.1.6...v0.1.7) (2026-05-20)


### Bug Fixes

* **mate:** include wasm runtime artifacts in npm package ([e7aaf67](https://github.com/getmatedev/mate/commit/e7aaf67eab8664021d19ab3cf98f8b55d6405992))

## [0.1.6](https://github.com/getmatedev/mate/compare/v0.1.5...v0.1.6) (2026-05-20)


### Bug Fixes

* **playground:** publish dist artifacts to npm ([816cdd3](https://github.com/getmatedev/mate/commit/816cdd325d74aaebd54aad3897025206c9fce029))

## [0.1.5](https://github.com/getmatedev/mate/compare/v0.1.4...v0.1.5) (2026-05-20)


### Bug Fixes

* **release:** publish @getmate/playground dependency chain ([37c97f4](https://github.com/getmatedev/mate/commit/37c97f4d33683c1e178ae5813507e7fc72541725))

## [0.1.4](https://github.com/getmatedev/mate/compare/v0.1.3...v0.1.4) (2026-05-20)


### Bug Fixes

* **mate:** bundle darwin-arm64 vendor in npm package ([61849a1](https://github.com/getmatedev/mate/commit/61849a1dbc879f30ba416b55d64cf4e98a6eccfc))

## [0.1.3](https://github.com/getmatedev/mate/compare/v0.1.2...v0.1.3) (2026-05-20)


### Bug Fixes

* **release:** preserve artifact filenames in github release ([934acd4](https://github.com/getmatedev/mate/commit/934acd4f87f4a38bd6861397ee0e3cae1e9299e5))

## [0.1.2](https://github.com/getmatedev/mate/compare/v0.1.1...v0.1.2) (2026-05-20)


### Bug Fixes

* **release:** disable npm provenance for private repository ([ab7ade2](https://github.com/getmatedev/mate/commit/ab7ade24608e75ddc7d44291e0297c93113925ad))

## [0.1.1](https://github.com/getmatedev/mate/compare/v0.1.0...v0.1.1) (2026-05-20)


### Bug Fixes

* **release:** publish local package path for npm ([74b9e9e](https://github.com/getmatedev/mate/commit/74b9e9eee4f4692249667676ff0426ee9475ecf0))

# [0.1.0](https://github.com/getmatedev/mate/compare/v0.0.0...v0.1.0) (2026-05-20)


### Bug Fixes

* **mate:** restore js api compatibility for workspace builds ([9b6831b](https://github.com/getmatedev/mate/commit/9b6831bd24fcdf97d10c9a58298c1de480b271c1))
* **mate:** skip bootstrap install inside workspace ([a3e5b3c](https://github.com/getmatedev/mate/commit/a3e5b3c41cd10894587114a05a70ea8b6ec63435))
* **release:** auto-discover wasm artifact paths ([4506b0c](https://github.com/getmatedev/mate/commit/4506b0caa8ac1840a0c672ca8b03c3ab0ce4779b))
* **release:** publish npm via exec to avoid npm version bug ([e5c305d](https://github.com/getmatedev/mate/commit/e5c305d40949078d1ebb17827163f2c9ce3d649e))
* **release:** use downloaded wasm artifact paths ([32657d8](https://github.com/getmatedev/mate/commit/32657d8e3535c2043635a31e8681a0f07cd85717))
* **tree-sitter:** use msvc warning flag on windows ([cec3636](https://github.com/getmatedev/mate/commit/cec3636fb671dfd522e2ffd4353d1f1af69ff434))


### Features

* **mate:** expose package version in cli and js api ([1c848fc](https://github.com/getmatedev/mate/commit/1c848fc6d92d5a27cde83a9833483e4503296e3c))
