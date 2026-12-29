import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useProjects } from '../../hooks/useProjects';
import { ADMIN_ROLES } from '../../utils/constants';
import SpentBreakdownModal from '../../components/common/SpentBreakdownModal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import CreateProject from './CreateProject';
import EditProjectModal from './EditProjectModal';
import ProjectCard from './ProjectCard';

const Projects = () => {
  const { user } = useAuth();
  const { projects, clients, refreshProjects, addProject, editProject, removeProject } = useProjects();

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedProjectForSpend, setSelectedProjectForSpend] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);

  const isAuthorized = Boolean(user && ADMIN_ROLES.includes(user.role));

  const handleCreate = async (payload) => {
    await addProject(payload);
    setShowAddForm(false);
  };

  const handleUpdate = async (projectId, payload) => {
    await editProject(projectId, payload);
    setEditingProject(null);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    await removeProject(projectToDelete.id);
    setProjectToDelete(null);
  };

  return (
    <div className="main-view">
      {/* Header bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 24
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--ink)',
              margin: '0 0 6px 0'
            }}
          >
            Projects Portfolio
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 16, margin: 0 }}>
            Capital allocation, budget spent tracking, and timelines
          </p>
        </div>

        {isAuthorized && (
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn btn-primary"
            style={{
              minHeight: 48,
              padding: '0 20px',
              fontSize: 16,
              fontWeight: 700,
              display: 'inline-flex',
              gap: 8,
              alignItems: 'center'
            }}
          >
            <Plus size={20} />
            <span>{showAddForm ? 'View Projects' : 'New Project'}</span>
          </button>
        )}
      </div>

      {showAddForm ? (
        <CreateProject clients={clients} onCreate={handleCreate} onCancel={() => setShowAddForm(false)} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 20 }}>
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isAuthorized={isAuthorized}
              onViewSpend={setSelectedProjectForSpend}
              onEdit={setEditingProject}
              onDelete={setProjectToDelete}
            />
          ))}
        </div>
      )}

      {/* Edit Project Modal */}
      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onSave={handleUpdate}
          onClose={() => setEditingProject(null)}
        />
      )}

      {/* Detailed Budget Spent & Expense Recording Modal */}
      {selectedProjectForSpend && (
        <SpentBreakdownModal
          project={selectedProjectForSpend}
          onClose={() => setSelectedProjectForSpend(null)}
          onExpenseAdded={refreshProjects}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(projectToDelete)}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.name || 'this project'}"? All sub-sites will be affected.`}
        confirmLabel="Delete Project"
        onConfirm={confirmDelete}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  );
};

export default Projects;
