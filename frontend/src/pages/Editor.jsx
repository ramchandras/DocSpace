
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";

import api, { CURRENT_USER_ID } from "../services/api";
import ShareDialog from "../components/ShareDialog";

import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Loader2,
  Save,
  Share2,
  Eye,
} from "lucide-react";

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [showShare, setShowShare] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [document, setDocument] = useState(null);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("Saved");

  const saveTimer = useRef(null);
  const titleRef = useRef(title);
  const editorRef = useRef(null);
  const canEditRef = useRef(false);

  titleRef.current = title;
  canEditRef.current = canEdit;

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder: "Start writing your document...",
      }),
    ],
    content: "",
    editable: false,
    immediatelyRender: false,

    editorProps: {
      attributes: {
        class: "min-h-[500px] outline-none text-slate-700 leading-8",
      },
    },

    onUpdate: ({ editor }) => {
      if (!canEditRef.current) return;

      setSaveStatus("Unsaved");
      clearTimeout(saveTimer.current);

      saveTimer.current = setTimeout(async () => {
        try {
          setSaveStatus("Saving...");

          await api.put(`/documents/${id}`, {
            title: titleRef.current,
            content: editor.getJSON(),
          });

          setSaveStatus("Saved");
        } catch (error) {
          console.error("Save failed:", error);
          setSaveStatus("Save failed");
        }
      }, 1000);
    },
  });

  editorRef.current = editor;

  // Update editor permissions
  useEffect(() => {
    if (editor) {
      editor.setEditable(canEdit);
    }
  }, [editor, canEdit]);

  // Load document and determine permissions
  useEffect(() => {
    let active = true;

    const loadDocument = async () => {
      try {
        setLoading(true);
        setDocument(null);

        const response = await api.get(`/documents/${id}`);
        const data = response.data;

        if (!active) return;

        setDocument(data);
        setTitle(data.title);

        const owner = data.ownerId === CURRENT_USER_ID;

        const currentShare = data.shares?.find(
          (share) => share.userId === CURRENT_USER_ID
        );

        const editable =
          owner || currentShare?.permission === "Editor";

        setIsOwner(owner);
        setCanEdit(editable);

        if (editorRef.current) {
          editorRef.current.commands.setContent(
            data.content || {
              type: "doc",
              content: [{ type: "paragraph" }],
            },
            { emitUpdate: false }
          );
        }
      } catch (error) {
        console.error("Failed to load document:", error);

        if (active) {
          setSaveStatus("Unable to load document");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDocument();

    return () => {
      active = false;
      clearTimeout(saveTimer.current);
    };
  }, [id]);

  // Save title changes
  const handleTitleChange = (value) => {
    if (!canEditRef.current) return;

    setTitle(value);
    titleRef.current = value;
    setSaveStatus("Unsaved");

    clearTimeout(saveTimer.current);

    saveTimer.current = setTimeout(async () => {
      try {
        setSaveStatus("Saving...");

        await api.put(`/documents/${id}`, {
          title: value,
          content: editorRef.current?.getJSON(),
        });

        setSaveStatus("Saved");
      } catch (error) {
        console.error("Title save failed:", error);
        setSaveStatus("Save failed");
      }
    }, 1000);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2
          className="animate-spin text-blue-600"
          size={32}
        />
      </div>
    );
  }

  // Document not found
  if (!document) {
    return (
      <div className="p-10 text-center">
        <p>Document could not be loaded.</p>

        <button
          onClick={() => navigate("/")}
          className="mt-4 text-blue-600 hover:underline"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  // Toolbar actions
  const toolbar = [
    {
      icon: Bold,
      action: () => editor?.chain().focus().toggleBold().run(),
      active: editor?.isActive("bold"),
    },
    {
      icon: Italic,
      action: () => editor?.chain().focus().toggleItalic().run(),
      active: editor?.isActive("italic"),
    },
    {
      icon: UnderlineIcon,
      action: () => editor?.chain().focus().toggleUnderline().run(),
      active: editor?.isActive("underline"),
    },
    {
      icon: Heading1,
      action: () =>
        editor?.chain().focus().toggleHeading({ level: 1 }).run(),
      active: editor?.isActive("heading", { level: 1 }),
    },
    {
      icon: Heading2,
      action: () =>
        editor?.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor?.isActive("heading", { level: 2 }),
    },
    {
      icon: List,
      action: () => editor?.chain().focus().toggleBulletList().run(),
      active: editor?.isActive("bulletList"),
    },
    {
      icon: ListOrdered,
      action: () => editor?.chain().focus().toggleOrderedList().run(),
      active: editor?.isActive("orderedList"),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={20} />
            Back
          </button>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              {!canEdit && <Eye size={16} />}

              {saveStatus === "Saving..." && (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              )}

              {saveStatus === "Saved" && canEdit && (
                <Save size={16} />
              )}

              {!canEdit ? "View only" : saveStatus}
            </div>

            {isOwner && (
              <button
                type="button"
                onClick={() => setShowShare(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                <Share2 size={17} />
                Share
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Editor */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-10">
          <input
            value={title}
            disabled={!canEdit}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Untitled Document"
            className="w-full text-3xl font-bold text-slate-800 outline-none mb-6 disabled:bg-transparent disabled:cursor-default"
          />

          {/* Formatting Toolbar */}
          {canEdit && (
            <div className="flex flex-wrap gap-2 border-y border-slate-200 py-3 mb-6">
              {toolbar.map((item, index) => {
                const Icon = item.icon;

                return (
                  <button
                    key={index}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={item.action}
                    className={`p-2 rounded hover:bg-slate-100 ${
                      item.active
                        ? "bg-blue-100 text-blue-600"
                        : "text-slate-600"
                    }`}
                  >
                    <Icon size={19} />
                  </button>
                );
              })}
            </div>
          )}

          {/* Viewer Notice */}
          {!canEdit && (
            <div className="mb-5 rounded-lg bg-blue-50 text-blue-700 px-4 py-3 text-sm">
              You have Viewer access. You can read this document but cannot edit it.
            </div>
          )}

          <EditorContent editor={editor} />
        </div>
      </main>

      {/* Share Dialog */}
      {showShare && isOwner && (
        <ShareDialog
          documentId={id}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}
