import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { UiActions } from "../store/ui-slice";
import { voteActions } from "../store/vote-slice";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const ConfirmVote = ({ selectedElection }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ✅ This should now be the full candidate object, not just an ID
  const selectedVoteCandidate = useSelector(
    (state) => state.vote?.selectedVoteCandidate
  );
  const currentVoter = useSelector((state) => state.vote?.currentVoter);
  const token = useSelector((state) => state.vote?.currentVoter?.token);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!selectedVoteCandidate) {
    return (
      <div className="modal">
        <div className="modal_content">
          <h3>No candidate selected yet</h3>
          <button
            className="btn sm"
            onClick={() => dispatch(UiActions.closeVoteCandidateModal())}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const confirmVote = async () => {
    if (!selectedVoteCandidate || !currentVoter) return;

    setLoading(true);
    setError(null);

    try {
      console.log("📩 VOTE REQUEST:", {
        candidateId: selectedVoteCandidate._id,
        currentVoterId: currentVoter._id || currentVoter.id,
        selectedElection,
      });

      await axios.post(
        `${process.env.REACT_APP_API_URL}/candidates/${selectedVoteCandidate._id}/vote`,
        {
          currentVoterId: currentVoter._id || currentVoter.id,
          selectedElection,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // ✅ Update Redux state
      dispatch(
        voteActions.changeCurrentVoter({
          ...currentVoter,
          votedElections: [
            ...(currentVoter.votedElections || []),
            selectedElection,
          ],
        })
      );

      // ✅ Close modal & go to Congrats page
      dispatch(UiActions.closeVoteCandidateModal());
      navigate("/congrats");

      // ✅ Trigger results refresh
      window.dispatchEvent(new Event("voteSuccess"));
    } catch (err) {
      console.error("❌ Error confirming vote:", err);
      setError("Failed to submit vote. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal">
      <div className="modal_content confirm_vote-content">
        <h3>Confirm Your Vote</h3>
        <p>Are you sure you want to vote for this candidate?</p>

        <div className="confirm_vote-image">
          <img
            src={selectedVoteCandidate.image}
            alt={selectedVoteCandidate.fullName}
          />
        </div>
        <h4>{selectedVoteCandidate.fullName}</h4>

        {error && <p className="error">{error}</p>}

        <div className="modal_actions">
          <button
            className="btn sm"
            onClick={() => dispatch(UiActions.closeVoteCandidateModal())}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="btn sm primary"
            onClick={confirmVote}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Confirm Vote"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmVote;
