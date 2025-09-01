import React, { useState, useEffect } from "react";
import { IoMdClose } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { UiActions } from "../store/ui-slice";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const UpdateElectionModal = ({
  electionId,
  currentTitle,
  currentDescription,
  currentThumbnailUrl,
}) => {
  const [title, setTitle] = useState(currentTitle || "");
  const [description, setDescription] = useState(currentDescription || "");
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = useSelector((state) => state?.vote?.currentVoter?.token);

  useEffect(() => {
    setTitle(currentTitle || "");
    setDescription(currentDescription || "");
    setThumbnail(null);
    setThumbnailPreview(null);
  }, [electionId, currentTitle, currentDescription, currentThumbnailUrl]);

  const closeModal = () => {
    dispatch(UiActions.closeUpdateElectionModal());
  };

  const updateElection = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!title.trim() || !description.trim()) {
      setError("Title and description are required");
      setIsLoading(false);
      return;
    }

    if (!token) {
      setError("Authentication token missing");
      setIsLoading(false);
      return;
    }

    try {
      const electionData = new FormData();
      electionData.append("title", title.trim());
      electionData.append("description", description.trim());

      if (thumbnail) {
        electionData.append("thumbnail", thumbnail);
      }

      const response = await axios.patch(
        `${process.env.REACT_APP_API_URL}/elections/${electionId}`,
        electionData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Election updated successfully:", response.data);

      // Reset and close
      setTitle("");
      setDescription("");
      setThumbnail(null);
      setThumbnailPreview(null);
      closeModal();
      navigate(0); // reload page
    } catch (error) {
      console.error("Failed to update election:", error);

      if (error.response) {
        setError(
          error.response.data?.message ||
            `Server error: ${error.response.status}`
        );
      } else if (error.request) {
        setError("Network error - please check your connection");
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const deleteElection = async () => {
    setError("");
    setIsDeleting(true);

    if (!token) {
      setError("Authentication token missing");
      setIsDeleting(false);
      return;
    }

    try {
      const response = await axios.delete(
        `${process.env.REACT_APP_API_URL}/elections/${electionId}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Election deleted successfully:", response.data);

      // Close modal and reload page
      closeModal();
      navigate(0); // reload page
    } catch (error) {
      console.error("Failed to delete election:", error);

      if (error.response) {
        setError(
          error.response.data?.message ||
            `Server error: ${error.response.status}`
        );
      } else if (error.request) {
        setError("Network error - please check your connection");
      } else {
        setError("An unexpected error occurred");
      }
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = [
        "image/png",
        "image/jpg",
        "image/jpeg",
        "image/webp",
        "image/avif",
      ];
      if (!validTypes.includes(file.type)) {
        setError(
          "Please select a valid image file (PNG, JPG, JPEG, WEBP, AVIF)"
        );
        e.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        e.target.value = "";
        return;
      }

      setThumbnail(file);
      setError("");
      
      // Create a preview
      const reader = new FileReader();
      reader.onload = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <section className="modal">
      <div className="modal_content">
        <header className="modal_header">
          <h4>Update Election</h4>
          <button
            type="button"
            className="modal_close"
            onClick={closeModal}
            disabled={isLoading || isDeleting}
          >
            <IoMdClose />
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={updateElection}>
          <div>
            <h6>Election Title:</h6>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isLoading || isDeleting}
              placeholder="Enter election title"
            />
          </div>
          <div>
            <h6>Election Description:</h6>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              disabled={isLoading || isDeleting}
              placeholder="Enter election description"
              rows="4"
            />
          </div>
          <div>
            <h6>Current Image:</h6>
            {currentThumbnailUrl && (
              <img
                src={currentThumbnailUrl}
                alt="Current election thumbnail"
                className="current-thumbnail"
              />
            )}
            <h6>Change Image (Optional):</h6>
            <input
              type="file"
              name="thumbnail"
              onChange={handleFileChange}
              accept="image/png, image/jpg, image/jpeg, image/webp, image/avif"
              disabled={isLoading || isDeleting}
            />
            {thumbnailPreview && (
              <div>
                <h6>New Image Preview:</h6>
                <img
                  src={thumbnailPreview}
                  alt="New thumbnail preview"
                  className="current-thumbnail"
                />
              </div>
            )}
            {thumbnail && (
              <div className="file-selected">New file: {thumbnail.name}</div>
            )}
          </div>
          
          <div className="modal_actions">
            <div className="modal_actions_left">
              {!confirmDelete ? (
                <button 
                  type="button" 
                  className="btn danger" 
                  onClick={() => setConfirmDelete(true)}
                  disabled={isLoading || isDeleting}
                >
                  Delete Election
                </button>
              ) : (
                <div className="delete-confirmation">
                  <p>Are you sure you want to delete this election?</p>
                  <div className="delete-confirmation-buttons">
                    <button 
                      type="button" 
                      className="btn danger" 
                      onClick={deleteElection}
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Deleting..." : "Yes, Delete"}
                    </button>
                    <button 
                      type="button" 
                      className="btn secondary" 
                      onClick={() => setConfirmDelete(false)}
                      disabled={isDeleting}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="modal_actions_right">
              <button 
                type="button" 
                className="btn secondary" 
                onClick={closeModal}
                disabled={isLoading || isDeleting}
              >
                Cancel
              </button>
              <button type="submit" className="btn primary" disabled={isLoading || isDeleting}>
                {isLoading ? "Updating..." : "Update Election"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default UpdateElectionModal;