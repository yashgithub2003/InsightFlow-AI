
import { useEffect, useState } from "react";
import api from "../services/api";

export default function DatabaseSources() {
  const [sources, setSources] = useState([]);

  const [dbname, setDbname] = useState("");
  const [dbURL, setDbURL] = useState("");

  const [showURL, setShowURL] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Get authentication token
  const getHeaders = () => {
    const token = localStorage.getItem("access_token");

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // =====================================
  // FETCH DATABASE SOURCES
  // =====================================

  const fetchSources = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/sources", {
        headers: getHeaders(),
      });

      setSources(response.data.sources || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to fetch database sources."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  // =====================================
  // ADD DATABASE SOURCE
  // =====================================

  const handleAddSource = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!dbname.trim() || !dbURL.trim()) {
      setError("Please enter both database name and URL.");
      return;
    }

    setAdding(true);

    try {
      const response = await api.post(
        "/sources",
        {
          dbname: dbname.trim(),
          dbURL: dbURL.trim(),
        },
        {
          headers: getHeaders(),
        }
      );

      setSuccess(
        response.data.message ||
        "Database added successfully."
      );

      setDbname("");
      setDbURL("");
      setShowURL(false);

      await fetchSources();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to add database."
      );
    } finally {
      setAdding(false);
    }
  };

  // =====================================
  // DELETE DATABASE SOURCE
  // =====================================

  const handleDeleteSource = async (sourceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this database connection?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(sourceId);

    try {
      const response = await api.delete(
        `/sources/${sourceId}`,
        {
          headers: getHeaders(),
        }
      );

      setSources((previousSources) =>
        previousSources.filter(
          (source) => source.id !== sourceId
        )
      );

      setSuccess(
        response.data.message ||
        "Database deleted successfully."
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete database."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================
  // COMPONENT UI
  // =====================================

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Database Connections
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your connected databases in one place.
            </p>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
            <p className="text-xs font-medium text-blue-600">
              Total Connections
            </p>

            <p className="text-2xl font-bold text-blue-700">
              {sources.length}
            </p>
          </div>

        </div>


        {/* ALERT MESSAGES */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}


        {/* ADD DATABASE FORM */}

        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Add New Database
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter your database connection details.
            </p>
          </div>


          <form
            onSubmit={handleAddSource}
            className="space-y-5"
          >

            {/* DATABASE NAME */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Database Name
              </label>

              <input
                type="text"
                value={dbname}
                onChange={(e) => setDbname(e.target.value)}
                placeholder="e.g. Sales Database"
                required
                maxLength={255}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>


            {/* DATABASE URL */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Database Connection URL
              </label>

              <div className="relative">

                <input
                  type={showURL ? "text" : "password"}
                  value={dbURL}
                  onChange={(e) => setDbURL(e.target.value)}
                  placeholder="postgresql://username:password@host:5432/database"
                  required
                  maxLength={1000}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={() => setShowURL(!showURL)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  {showURL ? "Hide" : "Show"}
                </button>

              </div>

              <p className="mt-2 text-xs text-slate-400">
                Your connection URL contains sensitive credentials.
              </p>
            </div>


            {/* SUBMIT BUTTON */}

            <div className="flex justify-end">

              <button
                type="submit"
                disabled={adding}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {adding ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Adding...
                  </>
                ) : (
                  <>
                    <span className="text-lg leading-none">+</span>
                    Add Database
                  </>
                )}
              </button>

            </div>

          </form>

        </div>


        {/* DATABASE LIST */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Saved Databases
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your registered database connections.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchSources}
              disabled={loading}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>

          </div>


          {/* LOADING */}

          {loading ? (

            <div className="flex flex-col items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

              <p className="mt-4 text-sm text-slate-500">
                Loading databases...
              </p>
            </div>

          ) : sources.length === 0 ? (

            /* EMPTY STATE */

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-14 text-center">

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl">
                🗄️
              </div>

              <h3 className="text-base font-semibold text-slate-800">
                No databases found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Add your first database connection using the form above.
              </p>

            </div>

          ) : (

            /* DATABASE CARDS */

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {sources.map((source) => (

                <div
                  key={source.id}
                  className="group rounded-xl border border-slate-200 p-5 transition hover:border-blue-300 hover:shadow-md"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex min-w-0 items-center gap-3">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">
                        🗄️
                      </div>

                      <div className="min-w-0">

                        <h3 className="truncate font-semibold text-slate-900">
                          {source.dbname}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Source ID: #{source.id}
                        </p>

                      </div>

                    </div>

                    <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      Saved
                    </span>

                  </div>


                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                    <span className="text-xs text-slate-400">
                      Database connection
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteSource(source.id)}
                      disabled={deletingId === source.id}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingId === source.id
                        ? "Deleting..."
                        : "Delete"}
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
