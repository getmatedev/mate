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
