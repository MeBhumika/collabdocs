
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

interface DocumentItem {
  id: number;
  title: string;
  content: string;
  updatedAt: string;
  permission?: string;
}

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [myDocuments, setMyDocuments] = useState<DocumentItem[]>([]);
  const [sharedDocuments, setSharedDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [shareDocumentId, setShareDocumentId] = useState<number | null>(null);
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState("viewer");
  const [shareMessage, setShareMessage] = useState("");
  const [sharing, setSharing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const [myResponse, sharedResponse] = await Promise.all([
          api.get("/documents"),
          api.get("/documents/shared-with-me"),
        ]);

        setMyDocuments(myResponse.data.documents);
        setSharedDocuments(sharedResponse.data.documents);
      } catch (err: any) {
        setError(err.response?.data?.message || "Unable to load documents.");
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleCreateDocument = async () => {
    try {
      const response = await api.post("/documents", {
        title: "Untitled Document",
        content: "",
      });

      navigate(`/editor/${response.data.document.id}`);
    } catch {
      setError("Unable to create document.");
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      setError("");
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/editor/${response.data.document.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to import this file.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleShare = async () => {
    if (!shareDocumentId || !shareEmail.trim()) {
      setShareMessage("Please enter an email address.");
      return;
    }

    try {
      setSharing(true);
      setShareMessage("");

      const response = await api.post(
        `/documents/${shareDocumentId}/share`,
        {
          email: shareEmail.trim(),
          permission: sharePermission,
        }
      );

      setShareMessage(response.data.message || "Document shared successfully!");
      setShareEmail("");
    } catch (err: any) {
      setShareMessage(
        err.response?.data?.message || "Unable to share document."
      );
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>CollabDocs</h1>
          <p>Welcome, {user?.name || "User"}</p>
        </div>

        <button onClick={handleLogout}>Logout</button>
      </header>

      <main className="dashboard-content">
        <div className="dashboard-title">
          <div>
            <h2>My Workspace</h2>
            <p>Manage your documents and collaborate with others.</p>
          </div>

          <div className="dashboard-actions">
            <button onClick={handleCreateDocument}>+ New Document</button>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Importing..." : "Import file"}
            </button>
            <input
              ref={fileInput}
              type="file"
              accept=".txt,.md,.docx,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleUpload}
              hidden
            />
          </div>
          <p className="upload-hint">Import a TXT, MD, or DOCX file.</p>
        </div>

        {error && <p className="error-message">{error}</p>}

        {loading ? (
          <p>Loading documents...</p>
        ) : (
          <>
            <section>
              <h2>My Documents</h2>

              {myDocuments.length === 0 ? (
                <p>No documents yet. Create your first document!</p>
              ) : (
                <div className="document-grid">
                  {myDocuments.map((doc) => (
                    <div className="document-card" key={doc.id}>
                      <div
                        onClick={() => navigate(`/editor/${doc.id}`)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            navigate(`/editor/${doc.id}`);
                          }
                        }}
                      >
                        <h3>{doc.title}</h3>
                        <p>
                          Last updated:{" "}
                          {new Date(doc.updatedAt).toLocaleDateString()}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setShareDocumentId(doc.id);
                          setShareMessage("");
                        }}
                      >
                        Share
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2>Shared With Me</h2>

              {sharedDocuments.length === 0 ? (
                <p>No documents have been shared with you.</p>
              ) : (
                <div className="document-grid">
                  {sharedDocuments.map((doc) => (
                    <div
                      className="document-card"
                      key={doc.id}
                      onClick={() => navigate(`/editor/${doc.id}`)}
                    >
                      <h3>{doc.title}</h3>
                      <p>Permission: {doc.permission}</p>
                      <p>
                        Last updated:{" "}
                        {new Date(doc.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {shareDocumentId !== null && (
          <div className="share-panel">
            <h2>Share Document</h2>

            <label htmlFor="share-email">Email of a registered user</label>
            <input
              id="share-email"
              type="email"
              placeholder="Enter user's email"
              value={shareEmail}
              onChange={(e) => setShareEmail(e.target.value)}
            />

            <label htmlFor="share-permission">Access level</label>
            <select
              id="share-permission"
              value={sharePermission}
              onChange={(e) => setSharePermission(e.target.value)}
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>

            <button onClick={handleShare} disabled={sharing}>
              {sharing ? "Sharing..." : "Share Document"}
            </button>

            <button
              onClick={() => {
                setShareDocumentId(null);
                setShareMessage("");
              }}
            >
              Cancel
            </button>

            {shareMessage && (
              <p
                className={
                  shareMessage.startsWith("Document shared successfully")
                    ? "share-success"
                    : "share-error"
                }
                role={
                  shareMessage.startsWith("Document shared successfully")
                    ? "status"
                    : "alert"
                }
              >
                {shareMessage}
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
