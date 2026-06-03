import { useEffect, useCallback } from "react";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { $generateHtmlFromNodes } from "@lexical/html";
import { registerCodeHighlighting } from "@lexical/code";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { ListNode, ListItemNode } from "@lexical/list";
import { CodeNode, CodeHighlightNode } from "@lexical/code";
import { LinkNode, AutoLinkNode } from "@lexical/link";
import { TableNode, TableCellNode, TableRowNode } from "@lexical/table";
import { HorizontalRuleNode } from "@lexical/react/LexicalHorizontalRuleNode";
import type { EditorState } from "lexical";
import { Toolbar } from "./Toolbar";
import { SlashMenu } from "./SlashMenu";

const theme = {
  ltr: "text-left",
  rtl: "text-right",
  paragraph: "mb-2",
  heading: {
    h1: "text-3xl font-bold mb-3 mt-6",
    h2: "text-2xl font-semibold mb-2 mt-5",
    h3: "text-xl font-semibold mb-2 mt-4",
    h4: "text-lg font-medium mb-1 mt-3",
  },
  list: {
    ul: "list-disc ml-6 mb-2",
    ol: "list-decimal ml-6 mb-2",
    listitem: "mb-1",
    checklist: "ml-6 mb-2",
    checklistItem: "flex items-center gap-2 mb-1",
  },
  quote: "border-l-3 border-accent pl-4 italic text-text-muted my-4",
  code: "bg-input rounded px-1.5 py-0.5 text-sm font-mono",
  codeHighlight: {
    atrule: "text-purple-400",
    attr: "text-blue-300",
    boolean: "text-orange-400",
    builtin: "text-yellow-300",
    cdata: "text-gray-400",
    char: "text-green-300",
    class: "text-yellow-300",
    "class-name": "text-yellow-300",
    comment: "text-gray-500 italic",
    constant: "text-orange-400",
    deleted: "text-red-400",
    doctype: "text-gray-400",
    entity: "text-red-400",
    function: "text-blue-300",
    important: "text-orange-400",
    inserted: "text-green-300",
    keyword: "text-purple-400",
    namespace: "text-red-400",
    number: "text-orange-400",
    operator: "text-blue-300",
    prolog: "text-gray-400",
    property: "text-blue-300",
    punctuation: "text-gray-400",
    regex: "text-orange-400",
    selector: "text-green-300",
    string: "text-green-300",
    symbol: "text-orange-400",
    tag: "text-red-400",
    url: "text-blue-300",
    variable: "text-yellow-300",
  },
  table: "border-collapse w-full my-4",
  tableCell: "border border-border p-2",
  tableCellHeader: "border border-border p-2 bg-card font-semibold",
  link: "text-blue-400 underline cursor-pointer",
  horizontalRule: "my-4 border-t border-border",
  image: "max-w-full rounded my-4",
};

function onError(error: Error) {
  console.error(error);
}

interface LexicalEditorProps {
  initialContent?: any
  onChange?: (html: string, json: any) => void
  placeholder?: string
}

export function LexicalEditor({
  initialContent,
  onChange,
  placeholder = "Type / for commands...",
}: LexicalEditorProps) {
  const initialConfig = {
    namespace: "AdminEditor",
    theme,
    onError,
    nodes: [
      HeadingNode,
      QuoteNode,
      ListNode,
      ListItemNode,
      CodeNode,
      CodeHighlightNode,
      LinkNode,
      AutoLinkNode,
      TableNode,
      TableCellNode,
      TableRowNode,
      HorizontalRuleNode,
    ],
    editorState: initialContent
      ? JSON.stringify(initialContent)
      : undefined,
  };

  return (
    <div className="editor-container rounded-xl border border-border bg-card">
      <LexicalComposer initialConfig={initialConfig}>
        <Toolbar />
        <div className="relative">
          <RichTextPlugin
            contentEditable={
              <ContentEditable className="editor-input text-sm leading-relaxed" />
            }
            placeholder={
              <div className="absolute top-4 left-4 text-text-muted text-sm pointer-events-none select-none">
                {placeholder}
              </div>
            }
            ErrorBoundary={({ children }) => <>{children}</>}
          />
          <HistoryPlugin />
          <ListPlugin />
          <CheckListPlugin />
          <TablePlugin />
          <LinkPlugin />
          <CodeHighlightPlugin />
          <SlashMenu />
          <EditorChangeHandler onChange={onChange} />
        </div>
      </LexicalComposer>
    </div>
  );
}

function EditorChangeHandler({
  onChange,
}: {
  onChange?: (html: string, json: any) => void
}) {
  const [editor] = useLexicalComposerContext();

  const handleChange = useCallback(
    (editorState: EditorState) => {
      editorState.read(() => {
        const html = $generateHtmlFromNodes(editor);
        const json = editorState.toJSON();
        onChange?.(html, json);
      });
    },
    [editor, onChange]
  );

  return <OnChangePlugin onChange={handleChange} />;
}

function CodeHighlightPlugin() {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    return registerCodeHighlighting(editor);
  }, [editor]);

  return null;
}
