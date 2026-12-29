import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { getLocalProjects, syncProjects } from '../services/projectService';
import {
  getLocalDocuments,
  syncDocumentsByProject,
  uploadDocument,
  deleteDocument
} from '../services/documentService';

export const useDocuments = () => {
  const { token } = useAuth();
  const [projects, setProjects] = useState(() => getLocalProjects());
  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const list = getLocalProjects();
    return list.length > 0 ? list[0].id : '';
  });
  const [documents, setDocuments] = useState(() => {
    const list = getLocalProjects();
    return list.length > 0 ? getLocalDocuments(list[0].id) : [];
  });
  const [loading, setLoading] = useState(false);

  const refreshProjects = useCallback(async () => {
    const lp = getLocalProjects();
    setProjects(lp);
    if (lp.length > 0) {
      setSelectedProjectId((curr) => curr || lp[0].id);
    }
    const synced = await syncProjects(token);
    if (Array.isArray(synced)) {
      setProjects(synced);
      if (synced.length > 0) {
        setSelectedProjectId((curr) =>
          curr && synced.some((p) => p.id === curr) ? curr : synced[0].id
        );
      }
    }
  }, [token]);

  const refreshDocuments = useCallback(async () => {
    if (!selectedProjectId) {
      setDocuments([]);
      return;
    }
    setDocuments(getLocalDocuments(selectedProjectId));
    setLoading(true);
    try {
      const synced = await syncDocumentsByProject(selectedProjectId, token);
      setDocuments(synced);
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId, token]);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  useEffect(() => {
    refreshDocuments();
  }, [refreshDocuments]);

  const addDocument = async (payload) => {
    const updated = await uploadDocument(payload, token);
    setDocuments(updated);
    return updated;
  };

  const removeDocument = async (docId) => {
    const updated = await deleteDocument(docId, selectedProjectId, token);
    setDocuments(updated);
    return updated;
  };

  return {
    projects,
    selectedProjectId,
    setSelectedProjectId,
    documents,
    loading,
    addDocument,
    removeDocument,
    refreshDocuments
  };
};
