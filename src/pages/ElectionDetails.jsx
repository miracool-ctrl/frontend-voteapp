import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { IoAddOutline } from "react-icons/io5";
import axios from "axios";
import ElectionCandidate from "../components/ElectionCandidate";
import AddCandidateModal from "../components/AddCandidateModal";
import { UiActions } from "../store/ui-slice";

const ElectionDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [voters, setVoters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = useSelector((state) => state?.vote?.currentVoter?.token);
  const addCandidateModalShowing = useSelector(
    (state) => state.ui.addCandidateModalShowing
  );

  // Fetch election details
  useEffect(() => {
    const fetchElectionData = async () => {
      try {
        setLoading(true);
        
        // Fetch election details
        const electionResponse = await axios.get(
          `${process.env.REACT_APP_API_URL}/elections/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setElection(electionResponse.data);

        // Fetch candidates for this election
        const candidatesResponse = await axios.get(
          `${process.env.REACT_APP_API_URL}/elections/${id}/candidates`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setCandidates(candidatesResponse.data);

        // Fetch voters for this election (if your API has this endpoint)
        const votersResponse = await axios.get(
          `${process.env.REACT_APP_API_URL}/elections/${id}/voters`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setVoters(votersResponse.data);

      } catch (error) {
        console.error("Error fetching election data:", error);
        setError("Failed to load election details");
      } finally {
        setLoading(false);
      }
    };

    if (id && token) {
      fetchElectionData();
    }
  }, [id, token]);

  const openModal = () => {
    dispatch(UiActions.openAddCandidateModal());
  };

  if (loading) {
    return (
      <section className="electionDetails">
        <div className="container electionDetails_container">
          <div className="loading">Loading election details...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="electionDetails">
        <div className="container electionDetails_container">
          <div className="error">{error}</div>
        </div>
      </section>
    );
  }

  if (!election) {
    return (
      <section className="electionDetails">
        <div className="container electionDetails_container">
          <div className="error">Election not found</div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="electionDetails">
        <div className="container electionDetails_container">
          <h2>{election.title}</h2>
          <p>{election.description}</p>
          
          <div className="electionDetails_image">
            <img src={election.thumbnail} alt={election.title} />
          </div>

          <menu className="electionDetails_candidates">
            <h3>Candidates</h3>
            {candidates.map((candidate) => (
              <ElectionCandidate key={candidate._id} {...candidate} />
            ))}

            <button className="add_candidate-btn" onClick={openModal}>
              <IoAddOutline />
            </button>
          </menu>

          <menu className="voters">
            <h3>Voters</h3>
            {voters.length > 0 ? (
              <table className="voters_table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {voters.map((voter) => (
                    <tr key={voter._id}>
                      <td>
                        <h5>{voter.fullName}</h5>
                      </td>
                      <td>{voter.email}</td>
                      <td>14:43:34</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No voters yet</p>
            )}
          </menu>
        </div>
      </section>
      
      {addCandidateModalShowing && <AddCandidateModal electionId={id} />}
    </>
  );
};

export default ElectionDetails;