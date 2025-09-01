import React, { useState } from "react";
import { IoMdClose } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { UiActions } from "../store/ui-slice";
import axios from "axios";

const AddCandidateModal = ({ electionId, onCandidateAdded }) => {
  const [fullName, setFullName] = useState("");
  const [motto, setMotto] = useState("");
  const [image, setImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const token = useSelector((state) => state?.vote?.currentVoter?.token);

  const closeModal = () => {
    dispatch(UiActions.closeAddCandidateModal());
  };

  const addCandidate = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!fullName.trim() || !motto.trim()) {
      setError("Full name and motto are required");
      setIsLoading(false);
      return;
    }

    if (!token) {
      setError("Authentication token missing");
      setIsLoading(false);
      return;
    }

    try {
      const candidateData = new FormData();
      candidateData.append("fullName", fullName.trim());
      candidateData.append("motto", motto.trim());
      candidateData.append("currentElection", electionId); // Changed from "election" to "currentElection"

      if (image) {
        candidateData.append("image", image);
      }

      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/candidates`,
        candidateData,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Candidate added successfully:", response.data);

      // Reset form and close modal
      setFullName("");
      setMotto("");
      setImage(null);
      
      // Refresh the candidates list
      if (onCandidateAdded) {
        onCandidateAdded();
      }
      
      closeModal();
    } catch (error) {
      console.error("Failed to add candidate:", error);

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

      setImage(file);
      setError("");
    }
  };

  return (
    <section className="modal">
      <div className="modal_content">
        <header className="modal_header">
          <h4>Add Candidate</h4>
          <button 
            type="button" 
            className="modal_close" 
            onClick={closeModal}
            disabled={isLoading}
          >
            <IoMdClose />
          </button>
        </header>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={addCandidate}>
          <div>
            <h6>Candidate Name:</h6>
            <input
              type="text"
              value={fullName}
              name="fullName"
              onChange={(e) => setFullName(e.target.value)}
              required
              disabled={isLoading}
              placeholder="Enter candidate name"
            />
          </div>
          <div>
            <h6>Candidate Motto:</h6>
            <input
              type="text"
              value={motto}
              name="motto"
              onChange={(e) => setMotto(e.target.value)}
              required
              disabled={isLoading}
              placeholder="Enter candidate motto"
            />
          </div>
          <div>
            <h6>Candidate Image:</h6>
            <input
              type="file"
              name="image"
              onChange={handleFileChange}
              accept="image/png, image/jpg, image/jpeg, image/webp, image/avif"
              disabled={isLoading}
              required
            />
          </div>
          <button 
            type="submit" 
            className="btn primary" 
            disabled={isLoading}
          >
            {isLoading ? "Adding..." : "Add Candidate"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default AddCandidateModal;