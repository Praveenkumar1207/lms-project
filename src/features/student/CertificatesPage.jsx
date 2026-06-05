import {useCallback, useEffect, useState} from 'react';
import {Empty, Spin, message} from 'antd';
import {SafetyCertificateOutlined} from '@ant-design/icons';

import {listCertificates, downloadCertificatePdf} from '../../services/certificateService';
import PageHeader from '../shared/components/PageHeader';
import CertificateCard from './components/CertificateCard';

/**
 * Student CertificatesPage
 *
 * Lists all certificates earned by the logged-in student.
 * Each card shows course name, issue date, verification code,
 * and a Download PDF action.
 */
function CertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listCertificates();
      setCertificates(res.data ?? []);
    } catch {
      message.error('Failed to load certificates.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCertificates();
  }, [fetchCertificates]);

  const handleDownload = async (cert) => {
    try {
      message.loading({content: 'Generating PDF...', key: 'downloadPdf'});
      const res = await downloadCertificatePdf(cert._id);
      const url = window.URL.createObjectURL(new Blob([res], {type: 'application/pdf'}));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${cert.courseName}-certificate.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      message.success({content: 'Certificate downloaded!', key: 'downloadPdf'});
    } catch {
      message.error({content: 'Failed to download certificate.', key: 'downloadPdf'});
    }
  };

  if (loading) {
    return (
      <div
        className='flex items-center justify-center'
        style={{minHeight: 300}}
      >
        <Spin size='large' />
      </div>
    );
  }

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='My Certificates'
        subtitle={
          certificates.length > 0 ?
            `You have earned ${certificates.length} certificate${
              certificates.length !== 1 ? 's' : ''
            }.` :
            'Complete courses to earn certificates.'
        }
      />

      {certificates.length === 0 ? (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r)',
            padding: '60px 24px',
            textAlign: 'center',
          }}
        >
          <Empty
            image={
              <SafetyCertificateOutlined
                style={{
                  fontSize: 64,
                  color: 'var(--text3)',
                  opacity: 0.5,
                }}
              />
            }
            description={
              <div>
                <p
                  style={{
                    color: 'var(--text2)',
                    fontSize: 15,
                    fontWeight: 500,
                    margin: '12px 0 4px',
                  }}
                >
                  No certificates yet
                </p>
                <p
                  style={{
                    color: 'var(--text3)',
                    fontSize: 13,
                  }}
                >
                  Complete a course to earn your first
                  certificate.
                </p>
              </div>
            }
          />
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '20px',
          }}
        >
          {certificates.map((cert) => (
            <CertificateCard
              key={cert._id}
              certificate={cert}
              onDownload={handleDownload}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CertificatesPage;
