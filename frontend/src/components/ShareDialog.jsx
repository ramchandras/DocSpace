
import { useEffect, useState } from "react";
import { X, Share2, Users, Loader2, Trash2 } from "lucide-react";
import api from "../services/api";

export default function ShareDialog({ documentId, onClose }) {
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState("Viewer");
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function fetchShares() {
    try {
      setLoading(true);
      const response = await api.get(`/sharing/${documentId}`);
      setShares(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load collaborators."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchShares();
  }, [documentId]);

  async function handleShare(e) {
    e.preventDefault();

    try {
      setSharing(true);
      setError("");
      setSuccess("");

      await api.post(`/sharing/${documentId}`, {
        email: email.trim(),
        permission,
      });

      setEmail("");
      setSuccess("Document shared successfully!");
      await fetchShares();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to share document."
      );
    } finally {
      setSharing(false);
    }
  }

  async function handlePermissionChange(userId, newPermission) {
    try {
      setError("");
      await api.post(`/sharing/${documentId}`, {
        email: shares.find((share) => share.userId === userId).user.email,
        permission: newPermission,
      });

      setSuccess("Permission updated successfully!");
      await fetchShares();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update permission."
      );
    }
  }

  async function handleRemove(userId) {
    if (!window.confirm("Remove this person's access?")) return;

    try {
      setError("");

      await api.delete(`/sharing/${documentId}/${userId}`);

      setSuccess("Access removed successfully!");
      await fetchShares();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to remove access."
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-xl">
        <div className="flex items-center justify-between p-5 border-b">
          <div className="flex items-center gap-2">
            <Share2 className="text-blue-600" size={21} />
            <h2 className="text-xl font-semibold">Share document</h2>
          </div>

          <button onClick={onClose} aria-label="Close">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleShare} className="p-5">
          <label className="block text-sm font-medium mb-2">
            Add people
          </label>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              className="flex-1 border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200"
            />

            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="Viewer">Viewer</option>
              <option value="Editor">Editor</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={sharing}
            className="mt-3 w-full bg-blue-600 text-white rounded-lg py-2.5 flex justify-center items-center gap-2 disabled:opacity-60"
          >
            {sharing && <Loader2 size={17} className="animate-spin" />}
            {sharing ? "Sharing..." : "Share"}
          </button>
        </form>

        {(error || success) && (
          <p
            className={`mx-5 mb-3 text-sm ${
              error ? "text-red-600" : "text-green-600"
            }`}
          >
            {error || success}
          </p>
        )}

        <div className="border-t p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users size={19} className="text-slate-500" />
            <h3 className="font-semibold">People with access</h3>
          </div>

          {loading ? (
            <div className="flex justify-center py-5">
              <Loader2 className="animate-spin text-blue-600" />
            </div>
          ) : shares.length === 0 ? (
            <p className="text-sm text-slate-500">
              No collaborators yet.
            </p>
          ) : (
            <div className="space-y-3">
              {shares.map((share) => (
                <div
                  key={share.id}
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {share.user.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {share.user.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={share.permission}
                      onChange={(e) =>
                        handlePermissionChange(
                          share.userId,
                          e.target.value
                        )
                      }
                      className="border rounded-md px-2 py-1 text-sm"
                    >
                      <option value="Viewer">Viewer</option>
                      <option value="Editor">Editor</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleRemove(share.userId)}
                      title="Remove access"
                      className="text-red-500 hover:bg-red-50 p-2 rounded"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
