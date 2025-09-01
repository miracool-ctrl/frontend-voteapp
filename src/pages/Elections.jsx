import React, { useState, useEffect } from "react";
import Election from "../components/Election";
import AddElectionModal from "../components/AddElectionModal";
import { useDispatch, useSelector } from "react-redux";
import { UiActions } from "../store/ui-slice";
import UpdateElectionModal from "../components/UpdateElectionModal";
import axios from "axios";
import Loader from "../components/Loader";

const Elections = () => {
  const [elections, setElections] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();

  // open add election modal
  const openModal = () => {
    dispatch(UiActions.openElectionModal());
  };

  // ✅ selectors
  const token = useSelector((state) => state?.vote?.currentVoter?.token);
  const isAdmin = useSelector((state) => state?.vote?.currentVoter?.isAdmin);

  const electionModalShowing = useSelector(
    (state) => state.ui.electionModalShowing
  );

  // ✅ object with isOpen + details
  const updateElectionModal = useSelector(
    (state) => state.ui.updateElectionModal
  );

  const getElections = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/elections`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data) {
        const normalized = response.data.map((election) => ({
          ...election,
          image: election.image?.startsWith("http")
            ? election.image
            : `${process.env.REACT_APP_API_URL}/${election.image}`,
        }));
        setElections(normalized);
      }
    } catch (error) {
      console.error("Failed to fetch elections:", error);
    }
    setIsLoading(false);
  };

  // ✅ fetch elections on mount
  useEffect(() => {
    if (token) {
      getElections();
    }
  }, [token]);

  return (
    <>
      <section className="elections">
        <div className="container elections_container">
          <header className="elections_header">
            <h1>Ongoing Elections</h1>
            {isAdmin && (
              <button className="btn primary" onClick={openModal}>
                Create New Election
              </button>
            )}
          </header>

          {isLoading ? (
            <Loader />
          ) : (
            <menu className="elections_menu">
              {elections.length > 0 ? (
                elections.map((election) => (
                  <Election key={election._id || election.id} {...election} />
                ))
              ) : (
                <p>No elections available</p>
              )}
            </menu>
          )}
        </div>
      </section>

      {/* ✅ Add Election Modal */}
      {electionModalShowing && <AddElectionModal />}

      {/* ✅ Update Election Modal */}
      {updateElectionModal.isOpen && (
        <UpdateElectionModal
          electionId={updateElectionModal.electionId}
          currentTitle={updateElectionModal.currentTitle}
          currentDescription={updateElectionModal.currentDescription}
          currentThumbnailUrl={updateElectionModal.currentThumbnailUrl}
        />
      )}
    </>
  );
};

export default Elections;
