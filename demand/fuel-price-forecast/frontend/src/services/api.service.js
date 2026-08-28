import axios from 'axios';
import { APP_CONFIG } from '../config/constants';

const apiClient = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: 30000,
});

export const apiService = {
  getDashboard: () => apiClient.get('/dashboard').then(res => res.data),
  
  getForecast: (city, fuel, days = 30) => 
    apiClient.get('/forecast', { params: { city, fuel, days } }).then(res => res.data),
    
  getHistoricalTrend: (city, fuel) => 
    apiClient.get('/analytics/history', { params: { city, fuel } }).then(res => res.data),
    
  getFutureForecast: (city, fuel, days = 90) => 
    apiClient.get('/analytics/future', { params: { city, fuel, days } }).then(res => res.data),
    
  getMonthlyTrend: (city, fuel) => 
    apiClient.get('/analytics/monthly', { params: { city, fuel } }).then(res => res.data),
    
  getYearlyTrend: (city, fuel) => 
    apiClient.get('/analytics/yearly', { params: { city, fuel } }).then(res => res.data),
    
  getFuelComparison: (city) => 
    apiClient.get('/analytics/fuel_comparison', { params: { city } }).then(res => res.data),
    
  getCityComparison: (fuel, days = 30) => 
    apiClient.get('/analytics/city_comparison', { params: { fuel, days } }).then(res => res.data),
    
  getMultiCityComparison: (cities, fuel, days = 30) => {
    const params = new URLSearchParams();
    cities.forEach(c => params.append('cities', c));
    params.append('fuel', fuel);
    params.append('days', days);
    return apiClient.get('/comparison', { params }).then(res => res.data);
  },
};

export default apiService;
