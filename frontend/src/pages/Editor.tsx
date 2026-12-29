import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import api from "../services/api";

interface DocumentData {
  id: number;
  title: string;
  content: string;
}

function textToDocument(text: string): JSONContent {
  return {
    type: "doc",
    content: text.split(/\r?\n/).map((line) => ({
      type: "paragraph",
      ...(line.length > 0
        ? { content: [{ type: "text", text: line }] }
        : {}),
    })),
  };
}

function parseDocumentContent(rawContent: string): JSONContent {
  if (!rawContent) return textToDocument("");

  try {
    const parsed: unknown = JSON.parse(rawContent);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "type" in parsed &&
      parsed.type === "doc" &&
      "content" in parsed &&
      Array.isArray(parsed.content)
    ) {
      return parsed as JSONContent;
    }
  } catch {
    // Older imports were stored as plain text.
  }

  return textToDocument(rawContent);
}

function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [permission, setPermission] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("Loading document...");
  const [error, setError] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingContent = useRef<string | null>(null);
  const canEditRef = useRef(false);
  const saveNowRef = useRef<() => Promise<void>>(async () => {});

  const canEdit = permission === "owner" || permission === "editor";
  canEditRef.current = canEdit;

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: "",
    editable: false,
    onUpdate: ({ editor: currentEditor }) => {
      if (!canEditRef.current) return;

      pendingContent.current = JSON.stringify(currentEditor.getJSON());
      setSaveStatus("Unsaved changes");

      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        saveTimer.current = null;
        void saveNowRef.current();
      }, 800);
    },
  });

  const persistPendingContent = useCallback(async () => {
    const content = pendingContent.current;
    if (!content || !id || !canEdit) return;

    try {
      setSaveStatus("Saving...");
      await api.put(`/documents/${id}`, { content });
      if (pendingContent.current === content) {
        pendingContent.current = null;
        setSaveStatus("All changes saved");
      }
    } catch (saveError: any) {
      setSaveStatus(
        saveError.response?.data?.message || "Save failed. Your changes are still here."
      );
    }
  }, [canEdit, id]);

  saveNowRef.current = persistPendingContent;

  useEffect(() => {
    let cancelled = false;

    const fetchDocument = async () => {
      try {
        const response = await api.get(`/documents/${id}`);
        if (cancelled) return;

        const document: DocumentData = response.data.document;
        setTitle(document.title);
        setPermission(response.data.access.permission);

        const content = parseDocumentContent(document.content || "");
        try {
          editor?.commands.setContent(content, { emitUpdate: false });
        } catch {
          editor?.commands.setContent(
            textToDocument(document.content || ""),
            { emitUpdate: false }
          );
        }

        setSaveStatus("All changes saved");
      } catch (requestError: any) {
        if (!cancelled) {
          setError(
            requestError.response?.data?.message ||
              "Could not load this document. Check your connection and try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (editor && id) void fetchDocument();
    return () => {
      cancelled = true;
    };
  }, [editor, id]);

  useEffect(() => {
    editor?.setEditable(canEdit);
  }, [editor, canEdit]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (pendingContent.current) void saveNowRef.current();
    };
  }, []);

  const saveContentNow = () => {
    if (!editor || !canEdit) return;
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    pendingContent.current = JSON.stringify(editor.getJSON());
    void saveNowRef.current();
  };

  const saveTitle = async () => {
    if (!canEdit || !id) return;

    try {
      await api.put(`/documents/${id}`, { title });
    } catch (saveError: any) {
      setSaveStatus(
        saveError.response?.data?.message || "Title save failed"
      );
    }
  };

  if (loading) {
    return <main className="editor-message">Loading document...</main>;
  }

  if (error || !editor) {
    return (
      <main className="editor-message">
        <p className="error-message">{error || "Editor unavailable"}</p>
        <button type="button" onClick={() => navigate("/dashboard")}>
          Back to dashboard
        </button>
      </main>
    );
  }

  return (
    <div className="editor-page">
      <header className="editor-header">
        <button type="button" onClick={() => navigate("/dashboard")}>
          ← Dashboard
        </button>

        <input
          className="document-title-input"
          aria-label="Document title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={saveTitle}
          disabled={!canEdit}
        />

        <span role="status">{saveStatus}</span>

        {canEdit && (
          <button type="button" onClick={saveContentNow}>
            Save
          </button>
        )}

        <span>{permission === "owner" ? "Owner" : permission}</span>
      </header>

      {canEdit && (
        <div className="editor-toolbar" aria-label="Text formatting">
          <button type="button" onClick={() => editor.chain().focus().toggleBold().run()}>
            Bold
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()}>
            Italic
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()}>
            Underline
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
            Heading 1
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
            Heading 2
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()}>
            Bulleted list
          </button>
          <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()}>
            Numbered list
          </button>
        </div>
      )}

      {!canEdit && (
        <p className="viewer-notice">
          You have view-only access to this document.
        </p>
      )}

      <main className="editor-content">
        <EditorContent editor={editor} />
      </main>
    </div>
  );
}

export default Editor;
