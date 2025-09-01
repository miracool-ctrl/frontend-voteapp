import ResultElection from "../components/ResultElection";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const Results = () => {
  const [elections, setElections] = useState([]);
  const [refreshFlag, setRefreshFlag] = useState(0);
  const token = useSelector((state) => state.vote?.currentVoter?.token);

  const getElections = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/elections`,
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setElections(response.data);
    } catch (error) {
      console.error("Error fetching elections:", error);
    }
  };

  useEffect(() => {
    getElections();
  }, [refreshFlag, token]);

  // Listen for custom event to refresh results after voting
  useEffect(() => {
    const handleVoteSuccess = () => {
      console.log("Refresh triggered by vote success");
      setRefreshFlag(prev => prev + 1);
    };

    window.addEventListener('voteSuccess', handleVoteSuccess);
    
    return () => {
      window.removeEventListener('voteSuccess', handleVoteSuccess);
    };
  }, []);

  const handleManualRefresh = () => {
    setRefreshFlag(prev => prev + 1);
  };

  return (
    <section className="results">
      <div className="container results_container">
        <div className="results-header">
          <h2>Election Results</h2>
         
        </div>
        
        {elections.map((election) => (
          <ResultElection
            key={election._id} 
            id={election._id}
            Nigerianflag={election.flag} 
            title={election.title}
            {...election}
          />
        ))}
      </div>
    </section>
  );
};

export default Results;