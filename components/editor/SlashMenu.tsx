"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getSelection,
  $isRangeSelection,
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  COMMAND_PRIORITY_NORMAL,
  KEY_DOWN_COMMAND,
  KEY_ARROW_DOWN_COMMAND,
  KEY_ARROW_UP_COMMAND,
  KEY_ENTER_COMMAND,
} from "lexical";
import { $createHeadingNode } from "@lexical/rich-text";
import { $setBlocksType } from "@lexical/selection";
import { $createListNode } from "@lexical/list";
import { $createQuoteNode } from "@lexical/rich-text";
import { $createCodeNode } from "@lexical/code";
import { INSERT_TABLE_COMMAND } from "@lexical/table";
import { INSERT_HORIZONTAL_RULE_COMMAND } from "@lexical/react/LexicalHorizontalRuleNode";
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Braces,
  Table,
  Minus,
  Text,
} from "lucide-react";

interface SlashMenuItem {
  title: string
  description: string
  icon: React.ReactNode
  action: () => void
}

export function SlashMenu() {
  const [editor] = useLexicalComposerContext();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const formatBlocks = (blockCreator: () => any) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, blockCreator);
      }
    });
  };

  const items: SlashMenuItem[] = [
    {
      title: "Text",
      description: "Plain paragraph",
      icon: <Text size={18} />,
      action: () => formatBlocks(() => $createParagraphNode()),
    },
    {
      title: "Heading 1",
      description: "Large heading",
      icon: <Heading1 size={18} />,
      action: () => formatBlocks(() => $createHeadingNode("h1")),
    },
    {
      title: "Heading 2",
      description: "Medium heading",
      icon: <Heading2 size={18} />,
      action: () => formatBlocks(() => $createHeadingNode("h2")),
    },
    {
      title: "Heading 3",
      description: "Small heading",
      icon: <Heading3 size={18} />,
      action: () => formatBlocks(() => $createHeadingNode("h3")),
    },
    {
      title: "Bullet List",
      description: "Unordered list",
      icon: <List size={18} />,
      action: () => formatBlocks(() => $createListNode("bullet")),
    },
    {
      title: "Numbered List",
      description: "Ordered list",
      icon: <ListOrdered size={18} />,
      action: () => formatBlocks(() => $createListNode("number")),
    },
    {
      title: "Checklist",
      description: "Task list",
      icon: <ListChecks size={18} />,
      action: () => formatBlocks(() => $createListNode("check")),
    },
    {
      title: "Blockquote",
      description: "Quote block",
      icon: <Quote size={18} />,
      action: () => formatBlocks(() => $createQuoteNode()),
    },
    {
      title: "Code Block",
      description: "Code with syntax highlighting",
      icon: <Braces size={18} />,
      action: () => formatBlocks(() => $createCodeNode()),
    },
    {
      title: "Table",
      description: "Insert a table",
      icon: <Table size={18} />,
      action: () => editor.dispatchCommand(INSERT_TABLE_COMMAND, { columns: "3", rows: "3" }),
    },
    {
      title: "Divider",
      description: "Horizontal line",
      icon: <Minus size={18} />,
      action: () => editor.dispatchCommand(INSERT_HORIZONTAL_RULE_COMMAND, undefined),
    },
  ];

  const filtered = query
    ? items.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase())
      )
    : items;

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, []);

  const execute = useCallback(
    (index: number) => {
      const list = query ? filtered : items;
      if (list[index]) {
        list[index].action();
        close();
      }
    },
    [filtered, query, items, close]
  );

  useEffect(() => {
    const removeKeyDown = editor.registerCommand(
      KEY_DOWN_COMMAND,
      (event: KeyboardEvent) => {
        if (event.key === "/" && !isOpen) {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            const text = selection.getTextContent();
            if (text === "/" || text.endsWith("/")) {
              event.preventDefault();
              setIsOpen(true);
              setQuery("");
              setSelectedIndex(0);
              return true;
            }
          }
        }
        return false;
      },
      COMMAND_PRIORITY_NORMAL
    );

    return () => {
      removeKeyDown();
    };
  }, [editor, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const removeArrowDown = editor.registerCommand(
      KEY_ARROW_DOWN_COMMAND,
      () => {
        setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
        return true;
      },
      COMMAND_PRIORITY_NORMAL
    );

    const removeArrowUp = editor.registerCommand(
      KEY_ARROW_UP_COMMAND,
      () => {
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
        return true;
      },
      COMMAND_PRIORITY_NORMAL
    );

    const removeEnter = editor.registerCommand(
      KEY_ENTER_COMMAND,
      (event: KeyboardEvent) => {
        event.preventDefault();
        execute(selectedIndex);
        return true;
      },
      COMMAND_PRIORITY_NORMAL
    );

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      removeArrowDown();
      removeArrowUp();
      removeEnter();
      document.removeEventListener("keydown", handleEscape);
    };
  }, [editor, isOpen, filtered, selectedIndex, execute, close]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="slash-menu absolute z-50"
      style={{
        top: 0,
        left: 0,
      }}
    >
      <div className="px-3 py-2 text-xs text-text-muted border-b border-border">
        {query ? `Filtering: "${query}"` : "Basic blocks"}
      </div>
      {filtered.map((item, index) => (
        <div
          key={item.title}
          className={`slash-menu-item ${index === selectedIndex ? "selected" : ""}`}
          onClick={() => execute(index)}
          onMouseEnter={() => setSelectedIndex(index)}
        >
          <div className="w-7 h-7 flex items-center justify-center rounded bg-card shrink-0">
            {item.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{item.title}</div>
            <div className="text-xs text-text-muted truncate">{item.description}</div>
          </div>
        </div>
      ))}
      {filtered.length === 0 && (
        <div className="px-3 py-4 text-xs text-text-muted text-center">
          No results
        </div>
      )}
    </div>
  );
}
