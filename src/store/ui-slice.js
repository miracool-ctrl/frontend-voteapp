import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  addCandidateModalShowing: false,
  voteCandidateModalShowing: false,
  electionModalShowing: false,
  updateElectionModal: {
    isOpen: false,
    electionId: null,
    currentTitle: "",
    currentDescription: "",
    currentThumbnailUrl: "",
  },
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    openAddCandidateModal(state) {
      state.addCandidateModalShowing = true;
    },
    closeAddCandidateModal(state) {
      state.addCandidateModalShowing = false;
    },
    openVoteCandidateModal(state) {
      state.voteCandidateModalShowing = true;
    },
    closeVoteCandidateModal(state) {
      state.voteCandidateModalShowing = false;
    },
    openElectionModal(state) {
      state.electionModalShowing = true;
    },
    closeElectionModal(state) {
      state.electionModalShowing = false;
    },

    //  update election modal with payload
    openUpdateElectionModal(state, action) {
      state.updateElectionModal = {
        isOpen: true,
        ...action.payload, // electionId, currentTitle, currentDescription, currentThumbnailUrl
      };
    },
    closeUpdateElectionModal(state) {
      state.updateElectionModal = {
        isOpen: false,
        electionId: null,
        currentTitle: "",
        currentDescription: "",
        currentThumbnailUrl: "",
      };
    },
  },
});

export const UiActions = uiSlice.actions;
export default uiSlice;
