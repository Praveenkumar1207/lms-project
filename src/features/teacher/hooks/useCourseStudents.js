import {useState, useEffect, useCallback} from 'react';
import {message} from 'antd';
import api from '../../../services/api';
import {API_PATHS} from '../../../constants/api';

export function useCourseStudents(courseId) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerStudent, setDrawerStudent] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const path = API_PATHS.COURSES.STUDENTS.replace(':courseId', courseId);
      const res = await api.get(path);
      const data = res?.data ?? res ?? [];
      setStudents(Array.isArray(data) ? data : data.students || []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load enrolled students.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    const load = async () => {
      await Promise.resolve();
      if (courseId) {
        fetchStudents();
      }
    };
    load();
  }, [fetchStudents, courseId]);

  const openStudentProgress = async (student) => {
    setDrawerStudent(student);
    setProgressData(null);
    setProgressLoading(true);
    const studentId = student._id || student.userId;
    try {
      const path = API_PATHS.COURSES.STUDENT_PROGRESS
          .replace(':courseId', courseId)
          .replace(':studentId', studentId);
      const res = await api.get(path);
      setProgressData(res?.data ?? res);
    } catch (err) {
      console.error(err);
      message.error('Failed to load student progress details.');
    } finally {
      setProgressLoading(false);
    }
  };

  const closeDrawer = () => {
    setDrawerStudent(null);
    setProgressData(null);
  };

  return {
    students,
    loading,
    drawerStudent,
    progressData,
    progressLoading,
    openStudentProgress,
    closeDrawer,
  };
}
