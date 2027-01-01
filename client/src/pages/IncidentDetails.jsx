import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Edit2, Trash2, User as UserIcon, Clock, UserPlus } from 'lucide-react';
import { incidentService } from '../services/incidentService';
import { useAuth } from '../context/AuthContext';
import {
  INCIDENT_PRIORITIES,
  INCIDENT_STATUSES,
  getStatusColor,
  getPriorityColor,
  canTransitionStatus,
} from '../utils/constants';

const IncidentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [incident, setIncident] = useState(null);
  const [comments, setComments] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchIncident = useCallback(async () => {
    try {
      const response = await incidentService.getIncidentById(id);
      setIncident(response.data);
      setEditForm({
        status: response.data.status,
        priority: response.data.priority,
        assignedTo: response.data.assignedTo?._id || '',
        resolution: response.data.resolution || '',
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load incident');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchComments = useCallback(async () => {
    try {
      const response = await incidentService.getComments(id);
      setComments(response.data);
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  }, [id]);

  const fetchUsers = useCallback(async () => {
    try {
      const api = (await import('../services/api')).default;
      const response = await api.get('/auth/users');
      setAvailableUsers(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setAvailableUsers([]);
    }
  }, []);

  useEffect(() => {
    fetchIncident();
    fetchComments();
    if (isAdmin) {
      fetchUsers();
    }
  }, [fetchIncident, fetchComments, fetchUsers, isAdmin]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    if (editForm.status && !canTransitionStatus(incident.status, editForm.status)) {
      setError(`Cannot transition from ${incident.status} to ${editForm.status}`);
      setSubmitting(false);
      return;
    }

    try {
      await incidentService.updateIncident(id, editForm);
      await fetchIncident();
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update incident');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this incident?')) {
      return;
    }
    try {
      await incidentService.deleteIncident(id);
      navigate('/incidents');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete incident');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommentLoading(true);
    try {
      await incidentService.addComment(id, newComment);
      setNewComment('');
      await fetchComments();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const canEdit = () => {
    if (isAdmin) return true;
    if (incident.reportedBy._id === user.id) return true;
    if (incident.assignedTo && incident.assignedTo._id === user.id) return true;
    return false;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
        {error || 'Incident not found'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/incidents')}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Incident Details</h1>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(!editing)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <Edit2 size={18} />
              {editing ? 'Cancel' : 'Edit'}
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              <Trash2 size={18} />
              Delete
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">{incident.title}</h2>
            
            <div className="flex flex-wrap gap-3 mb-6">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(incident.status)}`}>
                {incident.status}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(incident.priority)}`}>
                {incident.priority}
              </span>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-700">
                {incident.category}
              </span>
            </div>

            <div className="prose max-w-none">
              <p className="text-gray-600 whitespace-pre-wrap">{incident.description}</p>
            </div>

            {incident.resolution && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="font-medium text-green-800 mb-2">Resolution</h3>
                <p className="text-green-700">{incident.resolution}</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Comments</h3>
            
            <form onSubmit={handleAddComment} className="mb-6">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  disabled={commentLoading}
                />
                <button
                  type="submit"
                  disabled={commentLoading || !newComment.trim()}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={18} />
                  {commentLoading ? 'Sending...' : 'Send'}
                </button>
              </div>
            </form>

            {comments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No comments yet</p>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment._id} className="flex gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <UserIcon size={20} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-800">{comment.author.name}</span>
                        <span className="text-sm text-gray-500">
                          {new Date(comment.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-600">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Details</h3>
            
            {editing && canEdit() ? (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  >
                    {INCIDENT_STATUSES.map((status) => (
                      <option key={status} value={status} disabled={!canTransitionStatus(incident.status, status) && status !== incident.status}>
                        {status} {!canTransitionStatus(incident.status, status) && status !== incident.status ? '(not allowed)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={editForm.priority}
                    onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  >
                    {INCIDENT_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </select>
                </div>

                {isAdmin && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Assign To</label>
                    <select
                      value={editForm.assignedTo}
                      onChange={(e) => setEditForm({ ...editForm, assignedTo: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    >
                      <option value="">Unassigned</option>
                      {availableUsers.map((u) => (
                        <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                      ))}
                    </select>
                  </div>
                )}

                {editForm.status === 'Resolved' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Resolution</label>
                    <textarea
                      value={editForm.resolution}
                      onChange={(e) => setEditForm({ ...editForm, resolution: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                      placeholder="Describe how this was resolved"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <UserIcon size={18} className="text-gray-400" />
                  <div>
                    <p className="text-gray-500">Reported by</p>
                    <p className="font-medium text-gray-800">{incident.reportedBy.name}</p>
                  </div>
                </div>

                {incident.assignedTo && (
                  <div className="flex items-center gap-3 text-sm">
                    <UserIcon size={18} className="text-gray-400" />
                    <div>
                      <p className="text-gray-500">Assigned to</p>
                      <p className="font-medium text-gray-800">{incident.assignedTo.name}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 text-sm">
                  <Clock size={18} className="text-gray-400" />
                  <div>
                    <p className="text-gray-500">Created</p>
                    <p className="font-medium text-gray-800">
                      {new Date(incident.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <Clock size={18} className="text-gray-400" />
                  <div>
                    <p className="text-gray-500">Last Updated</p>
                    <p className="font-medium text-gray-800">
                      {new Date(incident.updatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentDetails;
