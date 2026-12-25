import '../DashboardView.css';
import { FormattedWorkspace } from '../../../types/Types';
import { Link } from "react-router";

interface PlacesCardProps {
  workspaces: FormattedWorkspace[];
}

const PlacesCard: React.FC<PlacesCardProps> = ({ workspaces }) => {
  return (
    <div className="card-container">
      {workspaces.map((workspace, index) => (
        <Link to={`/reservation/${workspace.id_workspace}`} key={index} className="card">
          <img src={workspace.image} alt={workspace.title} className="card-image" />
          <div className="card-content">
            <div className="flex justify-between items-center">
              <span className="tag w-auto ml-0 mr-auto px-2">{workspace.tag}</span>
            </div>
            <h3 className="title">{workspace.title}</h3>
            <p className="description">{workspace.description}</p>
            <p className="price mt-1">{workspace.price}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default PlacesCard;