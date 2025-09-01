import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Candidate from "../components/Candidate";
import ConfirmVote from "../components/ConfirmVote";
import { useSelector } from "react-redux";
import axios from "axios";


const Candidates = () => {
  const { id: selectedElection } = useParams();
  const [candidates, setCandidates] = useState([]);
  const [canVote, setCanVote] = useState(true);

  const voteCandidateModalShowing = useSelector(
    (state) => state.ui.voteCandidateModalShowing
  );

  const token = useSelector((state) => state.vote?.currentVoter?.token);
  const voterId = useSelector(
    (state) => state?.vote?.currentVoter?._id
  );
  const votedElections = useSelector(
    (state) => state?.vote?.currentVoter?.votedElections || []);

  const getCandidates = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/elections/${selectedElection}/candidates`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setCandidates(response.data);
    } catch (error) {
      console.error("Error fetching candidates:", error);
    }
  };

  useEffect(() => {
    getCandidates();
  }, [selectedElection]);

  // // ✅ check voting status safely inside useEffect
  // useEffect(() => {
  //   if (votedElections?.includes(selectedElection)) {
  //     setCanVote(false);
  //   } else {
  //     setCanVote(true);
  //   }
  // }, [votedElections, selectedElection]);

  // 
  




  useEffect(() => {
    getCandidates();
    // getVoter();
    if (votedElections?.includes(selectedElection)) {
      setCanVote(false);
    } 
  },[]);








  return (
    <>
      <section className="candidates">
        {!canVote ? (
          <header className="candidates_header">
            <h1>Already Voted in This Election</h1>
            <p>
              You are only allowed to vote once in each election. Please vote in
              another election or sign out.
            </p>
          </header>
        ) : (
          <>
            {candidates.length === 0 && (
              <header className="candidates_header">
                <h1>Inactive Election</h1>
                <p>
                  There are no candidates for this election at the moment.
                  Please check back later.
                </p>
              </header>
            )}

            <div className="container candidates_container">
              {candidates.length > 0 &&
                candidates.map((candidate) => (
                  <Candidate key={candidate._id} {...candidate} />
                ))}
            </div>
          </>
        )}
      </section>

      {voteCandidateModalShowing && <ConfirmVote selectedElection={selectedElection} />}
    </>
  );
};

export default Candidates;
