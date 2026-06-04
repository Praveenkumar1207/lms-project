import {useEffect, useState} from 'react';
import {useParams, Link} from 'react-router-dom';
import {Button, Result, Spin} from 'antd';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';

import {verifyCertificate} from '../../services/certificateService';

/**
 * Public VerifyCertificatePage
 *
 * Accessible without authentication.
 * Looks up a certificate by its verification code and
 * displays whether it is valid along with metadata.
 */
function VerifyCertificatePage() {
  const {verificationCode} = useParams();
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const verify = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await verifyCertificate(verificationCode);
        setCertificate(res.data);
      } catch (err) {
        setError(
            err?.message ?? 'Certificate verification failed.',
        );
      } finally {
        setLoading(false);
      }
    };
    if (verificationCode) verify();
  }, [verificationCode]);

  if (loading) {
    return (
      <div style={styles.wrapper}>
        <div style={styles.card}>
          <div style={styles.centered}>
            <Spin size='large' />
            <p style={styles.loadingText}>
              Verifying certificate…
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div style={styles.wrapper}>
        <div style={styles.card}>
          <Result
            icon={
              <CloseCircleOutlined
                style={{color: 'var(--danger)', fontSize: 56}}
              />
            }
            title={
              <span style={{color: 'var(--text1)'}}>
                Invalid Certificate
              </span>
            }
            subTitle={
              <span style={{color: 'var(--text3)'}}>
                {error || 'This verification code is invalid.'}
              </span>
            }
            extra={
              <Link to='/'>
                <Button type='primary'>Go Home</Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  // Extract populated fields
  const studentName =
    certificate.studentId?.name ??
    certificate.studentName ??
    '—';
  const courseName =
    certificate.courseId?.title ??
    certificate.courseName ??
    '—';
  const courseDesc =
    certificate.courseId?.description ?? '';
  const courseDifficulty =
    certificate.courseId?.difficulty ?? '';
  const tenantName =
    certificate.tenantId?.name ??
    certificate.tenantName ??
    '—';
  const issuedAt = certificate.issuedAt ?
    new Date(certificate.issuedAt).toLocaleDateString(
        'en-US',
        {year: 'numeric', month: 'long', day: 'numeric'},
    ) :
    '—';

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        {/* Top accent bar */}
        <div style={styles.accentBar} />

        {/* Header */}
        <div style={styles.header}>
          <div style={styles.iconCircle}>
            <CheckCircleOutlined
              style={{fontSize: 28, color: '#09090b'}}
            />
          </div>
          <h1 style={styles.title}>Certificate Verified</h1>
          <p style={styles.subtitle}>
            This certificate is authentic and valid.
          </p>
        </div>

        {/* Divider */}
        <div style={styles.divider} />

        {/* Certificate details */}
        <div style={styles.detailsGrid}>
          <DetailRow
            icon={<SafetyCertificateOutlined />}
            label='Course'
            value={courseName}
          />
          {courseDesc && (
            <p style={styles.courseDesc}>{courseDesc}</p>
          )}
          {courseDifficulty && (
            <DetailRow
              icon={<SafetyCertificateOutlined />}
              label='Difficulty'
              value={
                courseDifficulty.charAt(0).toUpperCase() +
                courseDifficulty.slice(1)
              }
            />
          )}
          <DetailRow
            icon={<UserOutlined />}
            label='Issued To'
            value={studentName}
          />
          <DetailRow
            icon={<SafetyCertificateOutlined />}
            label='Institution'
            value={tenantName}
          />
          <DetailRow
            icon={<CalendarOutlined />}
            label='Issue Date'
            value={issuedAt}
          />
          <DetailRow
            icon={<SafetyCertificateOutlined />}
            label='Certificate №'
            value={certificate.certificateNumber ?? '—'}
          />
        </div>

        {/* Verification code badge */}
        <div style={styles.verifyBadge}>
          <span style={styles.verifyLabel}>
            Verification Code
          </span>
          <code style={styles.verifyCode}>
            {verificationCode}
          </code>
        </div>

        <div style={{textAlign: 'center', paddingTop: 16}}>
          <Link to='/'>
            <Button type='default'>← Back to Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * A single detail row with icon, label, and value.
 */
function DetailRow({icon, label, value}) {
  return (
    <div style={styles.detailRow}>
      <span style={styles.detailIcon}>{icon}</span>
      <span style={styles.detailLabel}>{label}</span>
      <span style={styles.detailValue}>{value}</span>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    background: 'var(--surface2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    fontFamily: 'var(--font)',
  },
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--r-lg)',
    maxWidth: 520,
    width: '100%',
    padding: '40px 32px',
    position: 'relative',
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background:
      'linear-gradient(90deg, var(--success), var(--primary))',
  },
  header: {
    textAlign: 'center',
    marginBottom: 24,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: '50%',
    background:
      'linear-gradient(135deg, var(--success), #34d399)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    boxShadow: '0 4px 16px rgba(16, 185, 129, 0.3)',
  },
  title: {
    color: 'var(--text1)',
    fontSize: 22,
    fontWeight: 700,
    margin: '0 0 4px',
  },
  subtitle: {
    color: 'var(--text3)',
    fontSize: 14,
    margin: 0,
  },
  divider: {
    height: 1,
    background: 'var(--border)',
    margin: '0 0 24px',
  },
  detailsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    marginBottom: 24,
  },
  detailRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  detailIcon: {
    color: 'var(--primary)',
    fontSize: 14,
    flexShrink: 0,
    width: 18,
  },
  detailLabel: {
    color: 'var(--text3)',
    fontSize: 13,
    fontWeight: 500,
    minWidth: 100,
    flexShrink: 0,
  },
  detailValue: {
    color: 'var(--text1)',
    fontSize: 14,
    fontWeight: 500,
  },
  courseDesc: {
    color: 'var(--text3)',
    fontSize: 12,
    margin: '0 0 0 28px',
    lineHeight: 1.5,
  },
  verifyBadge: {
    background: 'var(--surface2)',
    borderRadius: 'var(--r-sm)',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  verifyLabel: {
    color: 'var(--text3)',
    fontSize: 12,
    fontWeight: 500,
  },
  verifyCode: {
    color: 'var(--success)',
    fontSize: 13,
    fontFamily: 'var(--mono)',
    letterSpacing: '0.05em',
    fontWeight: 600,
  },
  centered: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    padding: '40px 0',
  },
  loadingText: {
    color: 'var(--text3)',
    fontSize: 14,
    margin: 0,
  },
};

export default VerifyCertificatePage;
