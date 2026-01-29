import { useState } from 'react';
import { useResources, useUpdateResource, useDeleteResource, useCreateResource } from '../../hooks/useResources';
import { useToast } from '../../context/ToastContext';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../../components/ui';
import { Resource } from '../../types';
import './AdminResourcesPage.css';

const DAYS_OPTIONS = [
  { value: 'lundi', label: 'Lundi' },
  { value: 'mardi', label: 'Mardi' },
  { value: 'mercredi', label: 'Mercredi' },
  { value: 'jeudi', label: 'Jeudi' },
  { value: 'vendredi', label: 'Vendredi' },
  { value: 'samedi', label: 'Samedi' },
  { value: 'dimanche', label: 'Dimanche' },
];

export function AdminResourcesPage() {
  const { data: resources, isLoading, error, refetch } = useResources();
  const updateResource = useUpdateResource();
  const deleteResource = useDeleteResource();
  const createResource = useCreateResource();
  const { showToast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newResource, setNewResource] = useState({
    name: '',
    description: '',
    capacity: 4,
    startTime: '08:00',
    endTime: '18:00',
    days: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
    minDuration: 30,
    maxDuration: 240,
  });

  const handleCreateResource = async () => {
    if (!newResource.name.trim()) {
      showToast('Le nom est obligatoire', 'error');
      return;
    }
    try {
      // Formater les données pour l'API
      const formattedData = {
        name: newResource.name,
        description: newResource.description,
        capacity: newResource.capacity,
        isActive: true,
        availability: {
          startTime: newResource.startTime,
          endTime: newResource.endTime,
          days: newResource.days,
        },
        rules: {
          minDuration: newResource.minDuration,
          maxDuration: newResource.maxDuration,
        },
      };
      await createResource.mutateAsync(formattedData);
      showToast('Ressource créée avec succès', 'success');
      setShowCreateModal(false);
      setNewResource({
        name: '',
        description: '',
        capacity: 4,
        startTime: '08:00',
        endTime: '18:00',
        days: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
        minDuration: 30,
        maxDuration: 240,
      });
    } catch {
      showToast('Erreur lors de la création', 'error');
    }
  };

  const toggleDay = (day: string) => {
    setNewResource(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const handleToggleActive = async (resource: Resource) => {
    try {
      await updateResource.mutateAsync({
        id: resource.id,
        data: { isActive: !resource.isActive }
      });
      showToast(
        resource.isActive ? 'Ressource désactivée' : 'Ressource activée',
        'success'
      );
    } catch {
      showToast('Erreur lors de la mise à jour', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteResource.mutateAsync(deleteId);
      showToast('Ressource supprimée', 'success');
      setDeleteId(null);
    } catch {
      showToast('Erreur lors de la suppression', 'error');
    }
  };

  return (
    <div className="admin-resources">
      <header className="admin-resources__header">
        <div>
          <h1>Gestion des ressources</h1>
          <p>Gérer les ressources réservables</p>
        </div>
        <button className="admin-resources__add-btn" onClick={() => setShowCreateModal(true)}>
          + Ajouter une ressource
        </button>
      </header>

      {isLoading && <LoadingSpinner message="Chargement..." />}

      {error && (
        <ErrorMessage message="Erreur lors du chargement" onRetry={refetch} />
      )}

      {!isLoading && !error && (!resources || resources.length === 0) && (
        <EmptyState message="Aucune ressource" />
      )}

      {!isLoading && !error && resources && resources.length > 0 && (
        <div className="admin-resources__table-wrapper">
          <table className="admin-resources__table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Capacité</th>
                <th>Horaires</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map(resource => (
                <tr key={resource.id}>
                  <td>
                    <strong>{resource.name}</strong>
                    <span className="admin-resources__description">
                      {resource.description.substring(0, 50)}...
                    </span>
                  </td>
                  <td>{resource.capacity} pers.</td>
                  <td>{resource.availability.startTime} - {resource.availability.endTime}</td>
                  <td>
                    <span className={`admin-resources__status ${resource.isActive ? 'active' : 'inactive'}`}>
                      {resource.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-resources__actions">
                      <button 
                        className="admin-resources__btn"
                        onClick={() => handleToggleActive(resource)}
                      >
                        {resource.isActive ? 'Désactiver' : 'Activer'}
                      </button>
                      <button 
                        className="admin-resources__btn admin-resources__btn--danger"
                        onClick={() => setDeleteId(resource.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteId && (
        <div className="admin-resources__modal-overlay">
          <div className="admin-resources__modal">
            <h2>Supprimer cette ressource ?</h2>
            <p>Les réservations futures seront annulées.</p>
            <div className="admin-resources__modal-actions">
              <button
                className="admin-resources__btn"
                onClick={() => setDeleteId(null)}
              >
                Annuler
              </button>
              <button
                className="admin-resources__btn admin-resources__btn--danger"
                onClick={handleDelete}
                disabled={deleteResource.isPending}
              >
                {deleteResource.isPending ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="admin-resources__modal-overlay">
          <div className="admin-resources__modal admin-resources__modal--large">
            <h2>Nouvelle ressource</h2>
            
            <div className="admin-resources__form">
              <div className="admin-resources__form-group">
                <label>Nom *</label>
                <input
                  type="text"
                  value={newResource.name}
                  onChange={(e) => setNewResource(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Salle de réunion A"
                />
              </div>

              <div className="admin-resources__form-group">
                <label>Description</label>
                <textarea
                  value={newResource.description}
                  onChange={(e) => setNewResource(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description de la ressource..."
                  rows={3}
                />
              </div>

              <div className="admin-resources__form-row">
                <div className="admin-resources__form-group">
                  <label>Capacité</label>
                  <input
                    type="number"
                    value={newResource.capacity}
                    onChange={(e) => setNewResource(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))}
                    min={1}
                  />
                </div>

                <div className="admin-resources__form-group">
                  <label>Heure début</label>
                  <input
                    type="time"
                    value={newResource.startTime}
                    onChange={(e) => setNewResource(prev => ({ ...prev, startTime: e.target.value }))}
                  />
                </div>

                <div className="admin-resources__form-group">
                  <label>Heure fin</label>
                  <input
                    type="time"
                    value={newResource.endTime}
                    onChange={(e) => setNewResource(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>

              <div className="admin-resources__form-group">
                <label>Jours disponibles</label>
                <div className="admin-resources__days">
                  {DAYS_OPTIONS.map(day => (
                    <button
                      key={day.value}
                      type="button"
                      className={`admin-resources__day-btn ${newResource.days.includes(day.value) ? 'active' : ''}`}
                      onClick={() => toggleDay(day.value)}
                    >
                      {day.label.substring(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-resources__form-row">
                <div className="admin-resources__form-group">
                  <label>Durée min (min)</label>
                  <input
                    type="number"
                    value={newResource.minDuration}
                    onChange={(e) => setNewResource(prev => ({ ...prev, minDuration: parseInt(e.target.value) || 15 }))}
                    min={15}
                    step={15}
                  />
                </div>

                <div className="admin-resources__form-group">
                  <label>Durée max (min)</label>
                  <input
                    type="number"
                    value={newResource.maxDuration}
                    onChange={(e) => setNewResource(prev => ({ ...prev, maxDuration: parseInt(e.target.value) || 60 }))}
                    min={30}
                    step={30}
                  />
                </div>
              </div>
            </div>

            <div className="admin-resources__modal-actions">
              <button
                className="admin-resources__btn"
                onClick={() => setShowCreateModal(false)}
              >
                Annuler
              </button>
              <button
                className="admin-resources__btn admin-resources__btn--primary"
                onClick={handleCreateResource}
                disabled={createResource.isPending}
              >
                {createResource.isPending ? 'Création...' : 'Créer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
