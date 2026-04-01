import axios from 'axios';
import { API_BASE_URL } from '../config';
import { GoldPrice, GoldNewsResponse, GoldSignalResponse } from '../types';

const api = axios.create({ baseURL: API_BASE_URL, timeout: 30000 });

export async function fetchGoldPrice(): Promise<GoldPrice> {
  const res = await api.get<GoldPrice>('/api/gold/price');
  return res.data;
}

export async function fetchGoldNews(): Promise<GoldNewsResponse> {
  const res = await api.get<GoldNewsResponse>('/api/gold/news');
  return res.data;
}

export async function fetchGoldSignal(): Promise<GoldSignalResponse> {
  const res = await api.get<GoldSignalResponse>('/api/gold/signal');
  return res.data;
}
