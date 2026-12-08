
import React, { useEffect, useState } from "react";
import api from "../services/api";

const ChatHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [expandedId, setExpandedId] = useState(null);

    // =====================================
    // AUTH HEADERS
    // =====================================

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    });

    // =====================================
    // FETCH HISTORY
    // =====================================

    const fetchHistory = async () => {
        setLoading(true);
        setError("");

        try {
            const res = await api.get("/history", {
                headers: getHeaders(),
            });

            setHistory(res.data.history || []);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to load chat history."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    // =====================================
    // DELETE HISTORY
    // =====================================

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this chat history?")) {
            return;
        }

        setDeletingId(id);
        setError("");

        try {
            await api.delete(`/history/${id}`, {
                headers: getHeaders(),
            });

            setHistory((previous) =>
                previous.filter((item) => item.id !== id)
            );

            if (expandedId === id) {
                setExpandedId(null);
            }

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete history."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // =====================================
    // FORMAT DATE
    // =====================================

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleString();
    };

    // =====================================
    // UI
    // =====================================

    return (
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

            {/* HEADER */}

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Chat History
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        View your previous AI analyses and results.
                    </p>
                </div>

                <div className="flex items-center gap-3">

                    <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
                        {history.length} Records
                    </span>

                    <button
                        onClick={fetchHistory}
                        disabled={loading}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        {loading ? "Loading..." : "↻ Refresh"}
                    </button>

                </div>

            </div>


            {/* ERROR */}

            {error && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}


            {/* LOADING */}

            {loading ? (

                <div className="flex flex-col items-center py-12">

                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

                    <p className="mt-3 text-sm text-slate-500">
                        Loading chat history...
                    </p>

                </div>

            ) : history.length === 0 ? (

                /* EMPTY STATE */

                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">

                    <div className="mb-3 text-4xl">
                        💬
                    </div>

                    <h3 className="font-semibold text-slate-800">
                        No chat history yet
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Your completed AI analyses will appear here.
                    </p>

                </div>

            ) : (

                /* HISTORY LIST */

                <div className="space-y-4">

                    {history.map((item) => {

                        const details = item.history || {};
                        const isExpanded = expandedId === item.id;

                        return (

                            <div
                                key={item.id}
                                className="overflow-hidden rounded-xl border border-slate-200 transition hover:border-blue-200"
                            >

                                {/* HISTORY HEADER */}

                                <div className="p-4 sm:p-5">

                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                                        <div className="min-w-0 flex-1">

                                            <div className="mb-2 flex flex-wrap items-center gap-2">

                                                <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                                                    Analysis #{item.id}
                                                </span>

                                                <span className="text-xs text-slate-400">
                                                    {formatDate(details.created_at)}
                                                </span>

                                            </div>

                                            <h3 className="font-semibold text-slate-900">
                                                {details.query || "Untitled query"}
                                            </h3>

                                            {details.dbname && (
                                                <p className="mt-2 text-xs text-slate-500">
                                                    Database: {details.dbname}
                                                </p>
                                            )}

                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">

                                            <button
                                                onClick={() =>
                                                    setExpandedId(
                                                        isExpanded ? null : item.id
                                                    )
                                                }
                                                className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                            >
                                                {isExpanded
                                                    ? "Hide Details"
                                                    : "View Details"}
                                            </button>

                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                disabled={deletingId === item.id}
                                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                {deletingId === item.id
                                                    ? "Deleting..."
                                                    : "Delete"}
                                            </button>

                                        </div>

                                    </div>

                                </div>


                                {/* EXPANDED DETAILS */}

                                {isExpanded && (

                                    <div className="space-y-5 border-t border-slate-100 bg-slate-50 p-4 sm:p-5">

                                        {/* QUESTION */}

                                        <div>
                                            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                                                Question
                                            </h4>

                                            <p className="whitespace-pre-wrap text-sm text-slate-800">
                                                {details.query || "No query available"}
                                            </p>
                                        </div>


                                        {/* ANSWER */}

                                        <div>
                                            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                                                AI Answer
                                            </h4>

                                            <div className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700">
                                                {details.answer || "No answer available"}
                                            </div>
                                        </div>


                                        {/* VISUALIZATION COUNT */}

                                        <div>
                                            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                                                Visualizations
                                            </h4>

                                            <p className="text-sm text-slate-700">
                                                {Array.isArray(details.visualizations)
                                                    ? details.visualizations.length
                                                    : 0} visualizations generated
                                            </p>
                                        </div>

                                        {/* VISUALIZATION DATA */}

                                        {Array.isArray(details.visualizations) &&
                                            details.visualizations.length > 0 && (

                                                <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-700">
                                                    {JSON.stringify(
                                                        details.visualizations,
                                                        null,
                                                        2
                                                    )}
                                                </pre>
                                            )}

                                    </div>

                                )}

                            </div>

                        );
                    })}

                </div>

            )}

        </div>
    );
};

export default ChatHistory;
