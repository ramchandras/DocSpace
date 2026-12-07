
import { useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";

import Editor from "./pages/Editor";
import api from "./services/api";

import {
  FileText,
  Plus,
  Search,
  Clock,
  Star,
  Settings,
  Users,
  LayoutDashboard,
  MoreVertical,
  Loader2,
  Upload,
} from "lucide-react";

function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Fetch documents
  const fetchDocuments = async () => {
    try {
      setError("");
      const response = await api.get("/documents");
      setDocuments(response.data);
    } catch (err) {
      console.error("Failed to fetch documents:", err);
      setError("Unable to load documents. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Create new document
  const createDocument = async () => {
    try {
      setCreating(true);
      setError("");

      const response = await api.post("/documents", {
        title: "Untitled Document",
        content: {
          type: "doc",
          content: [{ type: "paragraph" }],
        },
      });

      const newDocument = response.data.document || response.data;

      setDocuments((previous) => [
        newDocument,
        ...previous,
      ]);

      navigate(`/documents/${newDocument.id}`);
    } catch (err) {
      console.error("Failed to create document:", err);
      setError("Unable to create document. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  // Upload file
  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedExtensions = [".txt", ".pdf", ".docx"];
    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Only TXT, PDF, and DOCX files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");

      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post("/upload", formData);

      const uploadedDocument = response.data.document;

      setDocuments((previous) => [
        uploadedDocument,
        ...previous,
      ]);
    } catch (err) {
      console.error("File upload failed:", err);
      setError(
        err.response?.data?.message ||
          "Unable to upload file. Please try again."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // Search documents
  const filteredDocuments = documents.filter((document) =>
    document.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 p-6 hidden md:flex flex-col">
        <h1 className="text-2xl font-bold text-blue-600 mb-10">
          DocSpace
        </h1>

        <nav className="space-y-2">
          <div className="flex items-center gap-3 bg-blue-50 text-blue-600 p-3 rounded-lg font-medium">
            <LayoutDashboard size={20} />
            Dashboard
          </div>

          <div className="flex items-center gap-3 p-3 text-slate-600">
            <FileText size={20} />
            My Documents
          </div>

          <div className="flex items-center gap-3 p-3 text-slate-600">
            <Users size={20} />
            Shared with me
          </div>

          <div className="flex items-center gap-3 p-3 text-slate-600">
            <Star size={20} />
            Starred
          </div>

          <div className="flex items-center gap-3 p-3 text-slate-600">
            <Clock size={20} />
            Recent
          </div>
        </nav>

        <div className="mt-auto flex items-center gap-3 text-slate-600 p-3">
          <Settings size={20} />
          Settings
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 md:p-10">
        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">
              My Documents
            </h2>

            <p className="text-slate-500 mt-2">
              Create, manage and collaborate on your documents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.pdf,.docx"
              className="hidden"
              onChange={handleFileUpload}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 px-5 py-3 rounded-lg"
            >
              {uploading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Upload size={20} />
              )}

              {uploading ? "Uploading..." : "Upload File"}
            </button>

            <button
              type="button"
              onClick={createDocument}
              disabled={creating}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-5 py-3 rounded-lg"
            >
              {creating ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Plus size={20} />
              )}

              New Document
            </button>
          </div>
        </header>

        {/* Search */}
        <div className="relative max-w-md mb-8">
          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={20}
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents..."
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg">
            {error}

            <button
              onClick={fetchDocuments}
              className="ml-3 underline font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {/* Document list heading */}
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-semibold text-lg text-slate-800">
            Recent Documents
          </h3>

          <span className="text-sm text-slate-500">
            {documents.length} documents
          </span>
        </div>

        {/* Documents */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2
              className="animate-spin text-blue-600"
              size={32}
            />
          </div>
        ) : filteredDocuments.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDocuments.map((document) => (
              <div
                key={document.id}
                onClick={() =>
                  navigate(`/documents/${document.id}`)
                }
                className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition cursor-pointer"
              >
                <div className="flex justify-between items-center mb-8">
                  <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
                    <FileText size={24} />
                  </div>

                  <button
                    type="button"
                    onClick={(event) => event.stopPropagation()}
                    className="text-slate-400"
                  >
                    <MoreVertical size={20} />
                  </button>
                </div>

                <h4 className="font-semibold text-slate-800 mb-2">
                  {document.title}
                </h4>

                <p className="text-sm text-slate-500">
                  Updated{" "}
                  {new Date(document.updatedAt).toLocaleDateString()}
                </p>

                <div className="border-t border-slate-100 mt-5 pt-4 flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    {document.owner?.name || "You"}
                  </span>

                  <FileText
                    size={18}
                    className="text-slate-400"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <FileText
              size={48}
              className="mx-auto text-slate-300 mb-4"
            />

            <h3 className="text-lg font-semibold text-slate-700">
              {search ? "No documents found" : "No documents yet"}
            </h3>

            <p className="text-slate-500 mt-2">
              Create your first document to get started.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

// Application routes
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/documents/:id" element={<Editor />} />
      </Routes>
    </BrowserRouter>
  );
}
