.PHONY: install cli wasm clean build
TARGET=wasm32-unknown-emscripten
CARGO=cargo

install:
	$(CARGO) update 

cli:
	$(CARGO) build --release
	$(CARGO) install --path . --force

clean:
	$(CARGO) clean

wasm:
	mkdir -p ./wasm
	cargo build --lib --release --target wasm32-unknown-emscripten
	emcc ./target/wasm32-unknown-emscripten/release/libmate.a \
		-o ./wasm/mate.js \
		-s EXPORTED_FUNCTIONS="['_malloc','_free','_parse_component','_analyze_component','_manifest_component','_check_component','_graph_component','_repair_plan_component','_skills_catalog','_skill_guide','_free_string']" \
		-s EXPORTED_RUNTIME_METHODS="['stringToUTF8','lengthBytesUTF8','UTF8ToString']" \
		-s MODULARIZE=1 \
		-s EXPORT_NAME=MateModule \
		-s MIN_NODE_VERSION=180300 \
		-s EXPORT_ES6=1

build: cli wasm
