import axios from "axios";
import type { ApiResponse } from "../types";


export const fetchArtworks = async (page: number, limit: number) => {
  const res = await axios.get<ApiResponse>(
    "https://api.artic.edu/api/v1/artworks",
    {
      params: { page, limit },
    }
  );

  return res.data;
};