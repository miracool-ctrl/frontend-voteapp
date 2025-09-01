import React from "react";
import Spinner from "react-bootstrap/Spinner";


const Loader = () => {
  return (
    <div className="loader">
      <Spinner animation="border" role="status" variant="primary" />
      <span className="ms-2">Loading...</span>
    </div>
  );
};

export default Loader;
