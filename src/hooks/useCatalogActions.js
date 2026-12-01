import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMediaId,
  loadWatchlist,
  saveWatchlist,
  toggleWatchlistItem,
} from "../utils/watchlist";

export function useCatalogActions() {
  const navigate = useNavigate();
  const [myList, setMyList] = useState(loadWatchlist);
  const [trailerModal, setTrailerModal] = useState({
    isOpen: false,
    movie: null,
  });

  useEffect(() => {
    saveWatchlist(myList);
  }, [myList]);

  const isInMyList = (item) => {
    const id = getMediaId(item);
    return myList.some((saved) => getMediaId(saved) === id);
  };

  const handleToggleWatchlist = (item) => {
    setMyList((prev) => toggleWatchlistItem(prev, item));
  };

  const handleMoreInfo = (item, catalog = []) => {
    navigate("/movie", { state: { movie: item, catalog } });
  };

  const handlePlay = (item, catalog = []) => {
    if (item?.video) {
      setTrailerModal({
        isOpen: true,
        movie: item,
      });
      return;
    }

    handleMoreInfo(item, catalog);
  };

  const closeTrailerModal = () => {
    setTrailerModal({
      isOpen: false,
      movie: null,
    });
  };

  return {
    myList,
    isInMyList,
    handleToggleWatchlist,
    handleMoreInfo,
    handlePlay,
    trailerModal,
    closeTrailerModal,
  };
}
