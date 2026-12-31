// NOTICE: This is auto-generated code by BridgeJS from JavaScriptKit,
// DO NOT EDIT.
//
// To update this file, just rebuild your project or run
// `swift package bridge-js`.

export type Exports = {
    /**
     * Mount the ElementaryUI-based interactive editor into the DOM element with
     * the given id. Builds a textarea + Render button + status line (managed by
     * ElementaryUI) plus a live SVG preview, and renders the default VGL.
     */
    mountEditor(elementId: string): void;
    editorRenderNow(): void;
    editorLongPressFired(): void;
    editorClipboardRead(text: string): void;
    /**
     * The bytes of an image, as a `Uint8Array`, for a name the editor asked
     * `__vgraphImages` about. Answers the name to keep them under, which is empty when
     * they are no image the editor can show.
     */
    editorImageArrived(name: string, bytes: any): string;
    /**
     * The same for one the host remembered, without drawing it.
     */
    editorImageRecalled(name: string, bytes: any): void;
    editorImagesRecalled(): void;
    /**
     * There is no image at a web address, or not any more. `node` is as `load` was given it.
     */
    editorImageNotFound(url: string, node: string): void;
    /**
     * There is one, but the website does not let other pages have it.
     */
    editorImageRefused(url: string, node: string): void;
    /**
     * Nothing is known about the address: the browser has no connection.
     */
    editorImageOffline(): void;
    setEditorVGL(text: string): void;
    /**
     * Load a document the host fetched for `?src=`. `name` is the last
     * path segment of the source, which is where the document's name comes
     * from — the same role a picked file's name plays.
     */
    openEditorDocument(text: string, name: string): boolean;
    /**
     * As `openEditorDocument`, for the bytes of a file, as a `Uint8Array`: a `.vglz` is no text.
     */
    openEditorFile(bytes: any, name: string): boolean;
    setEditorStatus(text: string): void;
    convertToDot(graph: string): string;
    /**
     * Produce the DOT for the host to lay out with Graphviz (decoupled path).
     * The host computes layout JSON from this DOT at JS top level and passes
     * it back to `renderGraphWithLayout` — keeping Graphviz off the nested
     * SwiftWasm→JS call path that corrupts the Emscripten module.
     */
    dotForLayout(graph: string): string;
    /**
     * Render a graph to SVG, in the view it names (`defaultView`). Graphviz layout
     * runs in-process inside this wasm module (swiftGraphviz) — no host-computed
     * layout JSON needed.
     */
    renderGraph(graph: string): string;
    /**
     * Dark-mode variant of `renderGraph` (§11 of the Diagram Style Guide).
     */
    renderGraphDark(graph: string): string;
    /**
     * SVG *and* the quality report, as `{"svg": …, "quality": [{part, severity, message}]}`.
     *
     * Restored: this export existed as `renderGraphWithQuality` until 99c8d5c,
     * where the Graphviz-decoupling refactor reused its body for a layout
     * variant and dropped the quality half — leaving `App.renderGraphWrappedInJSON`
     * ("the shape JavaScript callers read") with no JavaScript caller.
     * `renderGraph` discards the report the editor already displays.
     *
     * An empty `view` is the full model, even in a document that names a
     * `defaultView`. An unknown name returns the error listing the views.
     */
    renderGraphWithQuality(graph: string, view: string): string;
    /**
     * `[{"name": …, "label": …}]` in document order; `[]` for a document without views.
     */
    listViews(graph: string): string;
    /**
     * `{"vgl": …}`, the document with `node` decomposed, or `{"error": …}`.
     */
    decompose(graph: string, node: string): string;
    /**
     * A notation's self-describing Markdown, or `Error: …`.
     *
     * The same document as the CLI's `describe` subcommand and the
     * `describe_notation` MCP tool. Without this export a wasm host can
     * render every notation but not explain one, which is the half a model
     * needs first.
     */
    describeNotation(notation: string): string;
    /**
     * `{"text": …, "pictures": [{name, svg}]}` for the report called `name`
     * (`standard`, `review`, `findings`, `overview`, `details`), or `{"error": …}`.
     * `nodeTypes` (`"Pro, Con"`) are for `standard`, `overview` and `details`, `reach`
     * (`"upstream all"`) for `standard` and `details`. The pictures are named after
     * `pictures`: `"plan"` gives `plan-1.svg`. `""` leaves any of the three out;
     * without pictures nothing is laid out.
     */
    report(name: string, graph: string, nodeTypes: string, reach: string, pictures: string): string;
    engineVersion(): string;
    debugGraph(graph: string): string;
    /**
     * Lay out a graph (in-process Graphviz) and return position information as
     * text — node positions and edge paths.
     */
    layoutGraph(graph: string): string;
    exportToVGL(graph: string): string;
}
export type Imports = {
}
export function createInstantiator(options: {
    imports: Imports;
}, swift: any): Promise<{
    addImports: (importObject: WebAssembly.Imports) => void;
    setInstance: (instance: WebAssembly.Instance) => void;
    createExports: (instance: WebAssembly.Instance) => Exports;
}>;