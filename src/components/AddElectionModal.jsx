import React, { useState } from "react";
import { IoMdClose } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { UiActions } from "../store/ui-slice";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AddElectionModal = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState(null); // ✅ Changed from flag to thumbnail
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ✅ get token from Redux
  const token = useSelector((state) => state?.vote?.currentVoter?.token);

  // close add election modal
  const closeModal = () => {
    dispatch(UiActions.closeElectionModal());
  };

  const createElection = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Validate inputs
    if (!title.trim() || !description.trim()) {
      setError("Title and description are required");
      setIsLoading(false);
      return;
    }

    if (!thumbnail) { // ✅ Changed from flag to thumbnail
      setError("Please select an image");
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
      electionData.append("thumbnail", thumbnail); // ✅ Changed from flag to thumbnail

      // Debug: Log FormData contents
      for (let [key, value] of electionData.entries()) {
        console.log(`${key}:`, value);
      }

      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/elections`,
        electionData,
        {
          withCredentials: true,
          headers: { 
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Election created successfully:", response.data);
      
      // Reset form
      setTitle("");
      setDescription("");
      setThumbnail(null); // ✅ Changed from flag to thumbnail
      
      closeModal();
      navigate(0); // reload elections
      
    } catch (error) {
      console.error("Failed to create election:", error);
      
      // Detailed error logging
      if (error.response) {
        console.error("Error data:", error.response.data);
        console.error("Error status:", error.response.status);
        setError(error.response.data?.message || `Server error: ${error.response.status}`);
      } else if (error.request) {
        console.error("No response received:", error.request);
        setError("Network error - please check your connection");
      } else {
        console.error("Error:", error.message);
        setError("An unexpected error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ["image/png", "image/jpg", "image/jpeg", "image/webp", "image/avif"];
      if (!validTypes.includes(file.type)) {
        setError("Please select a valid image file (PNG, JPG, JPEG, WEBP, AVIF)");
        e.target.value = ""; // Clear file input
        return;
      }
      
      // Validate file size (e.g., 5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        e.target.value = "";
        return;
      }
      
      setThumbnail(file); // ✅ Changed from flag to thumbnail
      setError(""); // Clear any previous errors
    }
  };

  return (
    <section className="modal">
      <div className="modal_content">
        <header className="modal_header">
          <h4>Create New Election</h4>
          <button 
            type="button" 
            className="modal_close" 
            onClick={closeModal}
            disabled={isLoading}
          >
            <IoMdClose />
          </button>
        </header>

        {error && (
          <div className="error-message" style={{color: "red", margin: "10px 0", padding: "10px", background: "#ffe6e6"}}>
            {error}
          </div>
        )}

        <form onSubmit={createElection}>
          <div>
            <h6>Election Title:</h6>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isLoading}
              placeholder="Enter election title"
            />
          </div>
          <div>
            <h6>Election Description:</h6>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              disabled={isLoading}
              placeholder="Enter election description"
            />
          </div>
          <div>
            <h6>Election Image:</h6> {/* ✅ Changed label from Flag to Image */}
            <input
              type="file"
              name="thumbnail" 
              onChange={handleFileChange}
              accept="image/png, image/jpg, image/jpeg, image/webp, image/avif"
              required
              disabled={isLoading}
            />
            {thumbnail && ( // ✅ Changed from flag to thumbnail
              <div style={{fontSize: "12px", marginTop: "5px", color: "#666"}}>
                Selected: {thumbnail.name} {/* ✅ Changed from flag to thumbnail */}
              </div>
            )}
          </div>
          <button 
            type="submit" 
            className="btn primary"
            disabled={isLoading}
          >
            {isLoading ? "Creating..." : "Add Election"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default AddElectionModal;