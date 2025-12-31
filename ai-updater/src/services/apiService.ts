import axios from 'axios';
import { Article } from '../types';

const API_BASE_URL = process.env.BACKEND_API_URL || 'http://localhost:8000/api';

export async function fetchOriginalArticles(): Promise<Article[]> {
  try {
    const response = await axios.get(`${API_BASE_URL}/articles?isUpdated=false`);
    return response.data;
  } catch (error) {
    console.error('Error fetching articles:', error);
    throw error;
  }
}

export async function updateArticleById(id: number, data: Partial<Article>): Promise<Article> {
  try {
    const response = await axios.put(`${API_BASE_URL}/articles/${id}`, data);
    return response.data;
  } catch (error) {
    console.error('Error updating article:', error);
    throw error;
  }
}
