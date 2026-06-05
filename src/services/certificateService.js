import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * certificateService.js — certificate API calls.
 * Ownership: Chandu (Sprint 8).
 */

/**
 * List all certificates earned by the current student.
 */
export const listCertificates = () => {
  return api.get(API_PATHS.CERTIFICATES.LIST);
};

/**
 * Get a single certificate detail.
 * @param {string} certificateId
 */
export const getCertificate = (certificateId) => {
  const url = API_PATHS.CERTIFICATES.DETAIL
      .replace(':certificateId', certificateId);
  return api.get(url);
};

/**
 * Public: verify a certificate by its verification code.
 * No auth required.
 * @param {string} verificationCode
 */
export const verifyCertificate = (verificationCode) => {
  const url = API_PATHS.CERTIFICATES.VERIFY
      .replace(':verificationCode', verificationCode);
  return api.get(url);
};

/**
 * Download a certificate PDF as a Blob.
 * @param {string} certificateId
 */
export const downloadCertificatePdf = (certificateId) => {
  const url = API_PATHS.CERTIFICATES.DOWNLOAD
      .replace(':certificateId', certificateId);
  return api.get(url, {responseType: 'blob'});
};
