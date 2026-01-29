import { Link } from 'react-router-dom';
import { useResources } from '../../hooks/useResources';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../../components/ui';
import { ResourceCard } from '../../components/resources';
import './ResourcesListPage.css';

export function ResourcesListPage() {
  const { data: resources, isLoading, error, refetch } = useResources(true);

  return (
    <div className="resources-list">
      <header className="resources-list__header">
        <div>
          <h1 className="resources-list__title">Ressources disponibles</h1>
          <p className="resources-list__subtitle">
            Sélectionnez une ressource pour voir ses disponibilités
          </p>
        </div>
      </header>

      {isLoading && <LoadingSpinner message="Chargement des ressources..." />}

      {error && (
        <ErrorMessage
          message="Impossible de charger les ressources"
          onRetry={refetch}
        />
      )}

      {!isLoading && !error && (!resources || resources.length === 0) && (
        <EmptyState message="Aucune ressource disponible pour le moment" />
      )}

      {!isLoading && !error && resources && resources.length > 0 && (
        <div className="resources-list__grid">
          {resources.map(resource => (
            <Link 
              key={resource.id} 
              to={`/resources/${resource.id}`}
              className="resources-list__link"
            >
              <ResourceCard resource={resource} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
