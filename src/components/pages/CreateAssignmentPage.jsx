import React, { useState, useEffect, useRef } from 'react';
import {
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Upload,
  FileText,
  Sparkles,
  ShieldCheck,
  Eye,
  Radio,
  Clock,
  Layers,
  HelpCircle,
  X
} from 'lucide-react';
import { saveCohortAssignment } from '../../services/db';
import { checkOllamaAvailability } from '../../services/aiQuestionService';
import { GenerateAcademicQuestionPackage, ValidateQuestion } from '../../services/academicAssessmentEngine';

const DEPARTMENTS = [
  'Biotechnology',
  'Electronics and Communication Engineering (ECE)',
  'Computer Science and Engineering (CSE)',
  'Electrical and Electronics Engineering (EEE)',
  'Mechanical Engineering',
  'Civil Engineering',
  'Information Technology (IT)',
  'Artificial Intelligence and Data Science (AI & DS)',
  'Mechatronics Engineering',
  'Automobile Engineering',
  'Aeronautical Engineering',
  'Textile Technology',
  'Fashion Technology',
  'Electronics & Instrumentation Engineering (E&I)'
];

const BLOOM_LEVELS = ['Remembering', 'Understanding', 'Application', 'Analysis', 'Evaluation'];
const QUESTION_FORMATS = ['mcq', 'descriptive', 'numerical', 'scenario', 'diagram'];

export default function CreateAssignmentPage({ currentUser, onNavigate }) {
  const dept = currentUser?.department || '';
  const isECE = /ece|electronic|communicat/i.test(dept);
  const isCSE = /cse|computer|software/i.test(dept);
  const isMech = /mech/i.test(dept);

  const initSubject = isECE ? 'Communication Engineering' : (isCSE ? 'Computer Science' : (isMech ? 'Mechanical Engineering' : 'Communication Engineering'));
  const initSubjId = isECE ? 'ECE-401' : (isCSE ? 'CS-301' : (isMech ? 'ME-301' : 'ECE-401'));
  const initTopic = isECE ? 'Modulation' : (isCSE ? 'Database Normalization' : (isMech ? 'Heat Transfer' : 'Modulation'));
  const initConcepts = isECE ? 'Carrier Modulation, Bandwidth, Noise Figure' : (isCSE ? '1NF, 2NF, 3NF, BCNF' : (isMech ? 'Fourier Conduction, Thermal Resistance' : 'Carrier Modulation, Bandwidth, Noise Figure'));
  const initDept = isECE ? 'Electronics and Communication Engineering' : (isCSE ? 'Computer Science and Engineering' : (isMech ? 'Mechanical Engineering' : 'Electronics and Communication Engineering'));

  const [formData, setFormData] = useState({
    title: '',
    academicYear: '2026-2027',
    semester: 'Semester 5',
    subject: initSubject,
    subjectId: initSubjId,
    topic: initTopic,
    concepts: initConcepts,
    targetYear: 'III',
    targetSections: ['A'], // Default to Section A to prevent accidental institution-wide assignment
    targetDepartment: initDept,
    instructions: 'Authoritative viva examination. Complete all questions within the allocated duration. Progressive hints are enabled.',
    durationMinutes: 15,
    totalMarks: 100,
    questionCount: 10,
    difficultyPolicy: 'Adaptive (Bloom Dynamic Scale)',
    bloomLevels: ['Remembering', 'Understanding', 'Application', 'Analysis'],
    questionFormats: ['mcq', 'descriptive'],
    attemptLimit: 1,
    allowLateEntry: false,
    allowProgressiveHints: true,
    requireCameraMonitoring: false,
    requireFullscreen: false,
    allowFollowUpOral: true,
    perStudentVariantMode: true,
    answerDisclosurePolicy: 'after_submission',
    status: 'published',
    mode: 'Mixed',
    documentContext: '',
    uploadedFileName: ''
  });

  const [ollamaStatus, setOllamaStatus] = useState({ available: false, activeModel: null });
  const [loading, setLoading] = useState(false);
  const [publishStage, setPublishStage] = useState('');
  const [uploadStatus, setUploadStatus] = useState({ status: 'idle', message: '' });
  const [createdAssessment, setCreatedAssessment] = useState(null);
  const [error, setError] = useState('');
  const [lanInfo, setLanInfo] = useState({ hostIp: '127.0.0.1', port: 5173, studentUrl: 'http://localhost:5173/' });

  const publishInFlightRef = useRef(false);
  const publishRequestIdRef = useRef(null);
  const previewSignatureRef = useRef('');

  // Preview Modal State
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewQuestions, setPreviewQuestions] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  const questionPresets = [5, 10, 15, 20, 25, 30, 50];

  useEffect(() => {
    checkOllamaAvailability().then(res => setOllamaStatus(res));
    fetch('/api/lan-info')
      .then(res => res.json())
      .then(data => { if (data && data.studentUrl) setLanInfo(data); })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    publishRequestIdRef.current = null;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const parseJsonSafe = async (res) => {
    const raw = await res.text();
    if (!raw || !raw.trim()) {
      return { parseError: `Server returned an empty response (HTTP ${res.status}).` };
    }
    try {
      return JSON.parse(raw);
    } catch {
      return { parseError: `Server returned non-JSON response (HTTP ${res.status}).` };
    }
  };

  const toggleSection = (sec) => {
    setFormData(prev => {
      const exists = prev.targetSections.includes(sec);
      const next = exists ? prev.targetSections.filter(s => s !== sec) : [...prev.targetSections, sec];
      return { ...prev, targetSections: next.length > 0 ? next : [sec] };
    });
  };

  const toggleBloomLevel = (level) => {
    setFormData(prev => {
      const exists = prev.bloomLevels.includes(level);
      const next = exists ? prev.bloomLevels.filter(l => l !== level) : [...prev.bloomLevels, level];
      return { ...prev, bloomLevels: next.length > 0 ? next : [level] };
    });
  };

  const toggleFormat = (fmt) => {
    setFormData(prev => {
      const exists = prev.questionFormats.includes(fmt);
      const next = exists ? prev.questionFormats.filter(f => f !== fmt) : [...prev.questionFormats, fmt];
      return { ...prev, questionFormats: next.length > 0 ? next : [fmt] };
    });
  };

  // Handle Document Upload (PDF, PPT, DOCX, TXT) via real format-aware backend parser
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const isBinaryFormat = ['pdf', 'docx', 'pptx', 'xlsx', 'doc', 'ppt', 'zip', 'png', 'jpg', 'jpeg'].includes(ext);

    setError('');
    setUploadStatus({ status: 'uploading', message: `Parsing ${file.name}...` });

    const sanitizePlainText = (rawText) => {
      if (!rawText || typeof rawText !== 'string') return '';
      if (rawText.includes('\x00') || rawText.startsWith('PK\x03\x04') || rawText.startsWith('%PDF-')) {
        return '';
      }
      return rawText
        .split(/\n\s*\n/)
        .map(p => p.trim())
        .filter(p => {
          const lower = p.toLowerCase();
          return (
            p.length > 15 &&
            !lower.includes('[content_types]') &&
            !lower.includes('schemas.openxmlformats.org') &&
            !lower.includes('<types xmlns=') &&
            !lower.includes('<?xml')
          );
        })
        .join('\n\n');
    };

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result;
      if (typeof content !== 'string') return;

      const controller = new AbortController();
      const uploadTimeout = setTimeout(() => controller.abort(), 30000);
      try {
        const res = await fetch('/api/documents/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            facultyId: currentUser?.regNo || currentUser?.username || 'faculty',
            subjectId: formData.subjectId?.trim() || formData.subject?.trim() || 'GENERAL',
            filename: file.name,
            contentPayload: content,
            metadata: {
              subject: formData.subject.trim(),
              subjectId: formData.subjectId.trim(),
              topic: formData.topic.trim(),
              course: formData.targetDepartment,
              classYear: formData.targetYear,
              targetSections: formData.targetSections
            }
          })
        });
        const data = await parseJsonSafe(res);
        if (data?.parseError) throw new Error(data.parseError);
        if (data && data.success && Array.isArray(data.chunks) && data.chunks.length > 0) {
          const cleanExtracted = data.chunks
            .map(c => `[${c.sourceFile}${c.section ? ', ' + c.section : ''}${c.page ? ', p.' + c.page : ''}] ${c.text}`)
            .join('\n\n');
          const extractedConcepts = Array.isArray(data.knowledgeAcquired?.concepts) && data.knowledgeAcquired.concepts.length > 0
            ? data.knowledgeAcquired.concepts.join(', ')
            : null;
          publishRequestIdRef.current = null;
          setFormData(prev => ({
            ...prev,
            documentContext: cleanExtracted,
            uploadedFileName: file.name,
            concepts: extractedConcepts || prev.concepts
          }));
          setUploadStatus({
            status: 'indexed',
            message: `${data.chunks.length} verified academic passage(s) extracted cleanly${extractedConcepts ? ` (${data.knowledgeAcquired.concepts.length} concepts acquired)` : ''}.`
          });
          return;
        }
        const errMsg = data?.manifest?.warnings?.[0] || data?.error || data?.message || `Could not extract readable academic content from ${file.name}.`;
        setFormData(prev => ({ ...prev, documentContext: '', uploadedFileName: '' }));
        setUploadStatus({ status: 'error', message: errMsg });
        setError(errMsg);
      } catch (uploadErr) {
        if (uploadErr.name === 'AbortError') {
          const timeoutMsg = `Parsing ${file.name} timed out. Verify file size/integrity and retry.`;
          setUploadStatus({ status: 'error', message: timeoutMsg });
          setError(timeoutMsg);
          return;
        }
        if (!isBinaryFormat) {
          const cleanLocal = sanitizePlainText(content);
          if (cleanLocal) {
            publishRequestIdRef.current = null;
            setFormData(prev => ({
              ...prev,
              documentContext: cleanLocal,
              uploadedFileName: file.name
            }));
            setUploadStatus({ status: 'indexed', message: `${file.name} sanitized locally.` });
            return;
          }
        }
        const failMsg = `Document extraction requires the backend parser service for .${ext} files (${uploadErr.message}).`;
        setFormData(prev => ({ ...prev, documentContext: '', uploadedFileName: '' }));
        setUploadStatus({ status: 'error', message: failMsg });
        setError(failMsg);
      } finally {
        clearTimeout(uploadTimeout);
      }
    };

    if (isBinaryFormat) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  };

  // Staff Pre-Publish Question Preview & Validation
  const handlePreviewQuestions = async () => {
    if (!formData.topic.trim() || !formData.subject.trim()) {
      return setError('Please enter Subject and Topic before previewing questions.');
    }
    setError('');
    setPreviewLoading(true);

    try {
      const cleanSubj = formData.subject.trim();
      const cleanTop = formData.topic.trim();
      const previewCount = Math.min(10, parseInt(formData.questionCount, 10) || 5);
      const pkg = GenerateAcademicQuestionPackage({
        subjectName: cleanSubj,
        topic: cleanTop,
        count: previewCount,
        difficulty: formData.difficultyPolicy,
        questionType: formData.mode === 'Descriptive' ? 'descriptive' : 'mcq',
        documentContext: formData.documentContext
      });

      let resolvedQuestions = (pkg.questions || [pkg]).filter(q => q && q.valid !== false && q.questionText);

      // If synchronous registry has no direct entry for a custom topic, call unified backend planner + single AI
      if (!pkg.valid || resolvedQuestions.length === 0) {
        const res = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject: cleanSubj,
            topic: cleanTop,
            count: previewCount,
            difficulty: formData.difficultyPolicy,
            documentContext: formData.documentContext || '',
            questionType: formData.mode === 'Descriptive' ? 'conceptual' : 'mcq'
          })
        });
        const aiData = await res.json();
        const aiList = aiData.data?.questions || aiData.questions || [];
        if (!res.ok || !aiData.success || !Array.isArray(aiList) || aiList.length === 0) {
          throw new Error(aiData.message || pkg.message || `No validated questions generated for ${cleanSubj} -> ${cleanTop}.`);
        }
        resolvedQuestions = aiList;
      }

      const validationContext = {
        subjectName: cleanSubj,
        topic: cleanTop
      };

      // Validate each question
      resolvedQuestions.forEach(q => {
        const val = ValidateQuestion(q, validationContext);
        if (!val.valid) {
          throw new Error(`Question validation failure: ${(val.errors || val.reasons || []).join(', ')}`);
        }
      });

      setPreviewQuestions(resolvedQuestions);
      previewSignatureRef.current = `${cleanSubj}::${cleanTop}::${previewCount}::${(formData.documentContext || '').length}`;
      setPreviewModalOpen(true);
    } catch (err) {
      setError(err.message || 'Failed to generate preview questions.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (publishInFlightRef.current || loading) return;

    if (uploadStatus.status === 'uploading') {
      return setError('Uploaded document is still being processed. Wait until extraction completes before publishing.');
    }

    setError('');
    setCreatedAssessment(null);

    const count = parseInt(formData.questionCount, 10);
    const duration = parseInt(formData.durationMinutes, 10);
    const totalMarksNum = parseInt(formData.totalMarks, 10);
    if (!count || count < 1 || count > 100) {
      return setError('Question count must be between 1 and 100 questions.');
    }
    if (!duration || duration < 1) {
      return setError('Duration must be at least 1 minute.');
    }
    if (!totalMarksNum || totalMarksNum < 1) {
      return setError('Total marks must be at least 1.');
    }
    if (!formData.title.trim() || !formData.subject.trim() || !formData.topic.trim()) {
      return setError('Please fill in Assessment Title, Subject, and Topic.');
    }
    if (!Array.isArray(formData.targetSections) || formData.targetSections.length === 0) {
      return setError('Please select at least one authorized target section.');
    }

    publishInFlightRef.current = true;
    setLoading(true);
    setPublishStage('Validating assessment...');

    const reqId = publishRequestIdRef.current || `pub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    publishRequestIdRef.current = reqId;

    const controller = new AbortController();
    const requestTimeout = setTimeout(() => controller.abort(), 55000);
    let statusPoller = null;

    try {
      // Check if an earlier attempt with this idempotency key already completed or is still in progress
      try {
        const preCheck = await fetch('/api/assessments/publish-status', {
          method: 'GET',
          headers: { 'x-request-id': reqId }
        });
        if (preCheck.ok) {
          const preBody = await parseJsonSafe(preCheck);
          if (preBody?.status === 'published' && preBody?.assessment) {
            setPublishStage('Assessment published successfully!');
            setCreatedAssessment(preBody.assessment);
            publishRequestIdRef.current = null;
            return;
          }
        }
      } catch {
        // Proceed with publish POST if status endpoint is unreachable
      }

      if (formData.uploadedFileName || formData.documentContext) {
        setPublishStage('Processing uploaded documents...');
      }

      const isBiotechSubj = /biotech|bio/i.test(formData.subject);
      let conceptsList = formData.concepts.split(',').map(c => c.trim()).filter(Boolean);
      if (!isBiotechSubj) {
        conceptsList = conceptsList.filter(c => !/oxygen transfer|bioreactor|kla|fermentation|culture broth|sterilization/i.test(c));
        if (conceptsList.length === 0) conceptsList = [formData.topic.trim()];
      }

      const currentSig = `${formData.subject.trim()}::${formData.topic.trim()}::${count}::${(formData.documentContext || '').length}`;
      const reusableQuestions = previewQuestions.length === count && previewSignatureRef.current === currentSig
        ? previewQuestions
        : undefined;

      setPublishStage('Generating questions...');

      // Poll authoritative backend progress stage while POST runs
      statusPoller = setInterval(async () => {
        try {
          const sRes = await fetch('/api/assessments/publish-status', {
            method: 'GET',
            headers: { 'x-request-id': reqId }
          });
          if (sRes.ok) {
            const sJson = await parseJsonSafe(sRes);
            if (sJson?.stage && !sJson?.parseError) {
              setPublishStage(sJson.stage);
            }
          }
        } catch {
          // Ignore transient poll errors
        }
      }, 900);

      const payload = {
        clientRequestId: reqId,
        title: formData.title.trim(),
        subject: formData.subject.trim(),
        subjectId: formData.subjectId.trim(),
        topic: formData.topic.trim(),
        concepts: conceptsList,
        academicYear: formData.academicYear,
        semester: formData.semester,
        department: formData.targetDepartment,
        classYear: formData.targetYear,
        targetSections: formData.targetSections,
        instructions: formData.instructions,
        durationMinutes: duration,
        totalMarks: totalMarksNum,
        questionCount: count,
        questionFormats: formData.questionFormats,
        difficultyPolicy: formData.difficultyPolicy,
        bloomLevels: formData.bloomLevels,
        attemptLimit: parseInt(formData.attemptLimit, 10) || 1,
        allowLateEntry: formData.allowLateEntry,
        allowProgressiveHints: formData.allowProgressiveHints,
        requireCameraMonitoring: formData.requireCameraMonitoring,
        requireFullscreen: formData.requireFullscreen,
        allowFollowUpOral: formData.allowFollowUpOral,
        perStudentVariantMode: formData.perStudentVariantMode,
        answerDisclosurePolicy: formData.answerDisclosurePolicy,
        status: formData.status,
        documentContext: formData.documentContext,
        uploadedFileName: formData.uploadedFileName,
        ...(reusableQuestions ? { questions: reusableQuestions } : {})
      };

      const res = await fetch('/api/assessments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-request-id': reqId
        },
        signal: controller.signal,
        body: JSON.stringify({
          ...payload,
          facultyUser: {
            username: currentUser?.regNo || currentUser?.username || 'faculty',
            name: currentUser?.fullName || currentUser?.name || 'Lead Faculty Examiner',
            department: currentUser?.department || formData.targetDepartment,
            role: 'faculty'
          }
        })
      });

      setPublishStage('Validating questions and marks...');
      const serverRes = await parseJsonSafe(res);
      if (serverRes?.parseError) {
        throw new Error(serverRes.parseError);
      }
      if (!res.ok || !serverRes?.success || !serverRes?.assessment) {
        throw new Error(serverRes?.message || serverRes?.error || `Server rejected assessment publication (HTTP ${res.status}).`);
      }

      setPublishStage('Saving assessment...');
      const published = serverRes.assessment;
      const cohortLabel = `Year ${formData.targetYear} • Sec ${formData.targetSections.join(', ')} (${formData.targetDepartment})`;
      try {
        saveCohortAssignment({
          id: published.id,
          assignmentName: formData.title.trim(),
          subjectName: formData.subject.trim(),
          subject: formData.subject.trim(),
          subjectId: published.subjectId,
          topic: formData.topic.trim(),
          targetYear: formData.targetYear,
          targetSection: formData.targetSections[0] || 'A',
          targetSections: formData.targetSections,
          targetDepartment: formData.targetDepartment,
          assignedTo: cohortLabel,
          deadlineMinutes: duration,
          totalMarks: totalMarksNum,
          questionCount: published.questionCount || count,
          difficultyPolicy: formData.difficultyPolicy,
          hintPolicy: formData.allowProgressiveHints ? 'Progressive 4-Level Guidance' : 'Disabled',
          mode: formData.mode,
          documentContext: published.documentContext || formData.documentContext,
          facultyName: currentUser?.fullName || 'Lead Faculty Examiner',
          facultyId: currentUser?.regNo || 'faculty'
        });
      } catch {
        // Server persistence succeeded authoritatively; do not fail publication if local mirror quota is full
      }

      setPublishStage('Assessment published successfully!');
      publishRequestIdRef.current = null;
      setCreatedAssessment(published);
    } catch (err) {
      if (err?.name === 'AbortError') {
        setError('Publishing timed out waiting for server response. Your configuration and uploaded document are preserved — click Retry Publish (idempotent check will prevent duplicates).');
      } else {
        setError(err?.message || 'Failed to publish assessment.');
      }
    } finally {
      clearTimeout(requestTimeout);
      if (statusPoller) clearInterval(statusPoller);
      publishInFlightRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in w-full py-2 text-left">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-[#E2D3A7] pb-4">
        <div>
          <span className="text-xs font-mono text-[#718096]">Integrated Viva Creator • Authoritative Staff Suite</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D3748] mt-1">
            Create & Assign Viva Assessment
          </h1>
          <p className="text-sm font-medium text-[#718096]">
            Configure academic context, target specific class & sections, attach reference notes, and schedule multi-device examination
          </p>
        </div>
        <button
          onClick={() => onNavigate('faculty-dashboard')}
          className="btn-outline text-xs h-[40px] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          Dashboard
        </button>
      </div>

      <div className="w-full">
        <div className="ent-card p-6 sm:p-10 space-y-8 bg-[#FFFCF4] border-2 border-[#E2D3A7] rounded-3xl shadow-xl shadow-[#B7791F]/10">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E2D3A7] pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FFF3D6] border-2 border-[#E2D3A7] flex items-center justify-center text-[#B7791F]">
                <PlusCircle className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#2D3748]">Staff Viva Assessment Architect</h2>
                <p className="text-xs sm:text-sm text-[#718096]">Document-grounded, multi-device delivery with server-authoritative sessions</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FFF3D6] border border-[#E2D3A7] text-xs font-bold text-[#8B5E34]">
              <Sparkles className="w-4 h-4 text-[#B7791F]" />
              <span>AI Question Generation: {ollamaStatus.available ? 'Inference Engine Ready' : 'Domain Ontology Active'}</span>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-[#FFF0F0] border-2 border-[#FECACA] text-[#C53030] text-sm font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="px-4 py-1.5 rounded-lg bg-[#C53030] hover:bg-[#9B2C2C] text-white text-xs font-extrabold cursor-pointer shrink-0 disabled:opacity-50"
              >
                Retry Publish
              </button>
            </div>
          )}

          {loading && publishStage && (
            <div className="p-3.5 rounded-xl bg-[#FFF8E8] border-2 border-[#E2D3A7] text-[#8B5E34] text-xs font-bold flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#B7791F] animate-spin shrink-0" />
              <span>{publishStage}</span>
            </div>
          )}

          {createdAssessment && (
            <div className="p-6 rounded-2xl bg-[#E6F4EA] border-2 border-[#A8DAB5] space-y-4">
              <div className="flex items-center gap-2.5 text-lg font-extrabold text-[#2F855A]">
                <CheckCircle2 className="w-6 h-6" />
                <span>Viva Assessment Successfully Published & Locked!</span>
              </div>
              <p className="text-sm text-[#2F855A]">
                Assigned strictly to <strong>Year {createdAssessment.classYear} • Section(s) [{createdAssessment.targetSections.join(', ')}] ({createdAssessment.department})</strong>.
                Only enrolled students in these sections are authorized to attend.
              </p>

              <div className="p-3 bg-white/95 rounded-xl border border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-emerald-950 block">Authorized Student PC / Mobile URL:</span>
                  <span className="font-mono text-emerald-800 select-all">{lanInfo.studentUrl}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(lanInfo.studentUrl);
                      alert(`Copied link: ${lanInfo.studentUrl}`);
                    }}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg cursor-pointer text-xs"
                  >
                    Copy Student Link
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('live-monitor')}
                    className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg cursor-pointer text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Radio className="w-3.5 h-3.5" /> Open Staff Live Monitor
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('live-monitor')}
                  className="btn-primary h-[40px] px-5 text-xs font-bold cursor-pointer"
                >
                  Go to Live Assessment Monitor
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedAssessment(null)}
                  className="btn-outline h-[40px] px-5 text-xs font-bold cursor-pointer"
                >
                  Create Another Assignment
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* 1. Academic Year, Semester, and Department */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#2D3748]">Academic Year</label>
                <select
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                >
                  <option value="2026-2027">2026-2027</option>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2024-2025">2024-2025</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#2D3748]">Semester</label>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                    <option key={s} value={`Semester ${s}`}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#2D3748]">Department / Programme</label>
                <select
                  name="targetDepartment"
                  value={formData.targetDepartment}
                  onChange={handleChange}
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                >
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            {/* 2. Assessment Title, Subject & Subject ID */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-6 space-y-1.5">
                <label className="block text-sm font-bold text-[#2D3748]">Assessment Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Bioreactor Oxygen Transfer & Sterilization Viva"
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                  required
                />
              </div>

              <div className="sm:col-span-4 space-y-1.5">
                <label className="block text-sm font-bold text-[#2D3748]">Subject Name</label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="e.g. Biotechnology"
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                  required
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-sm font-bold text-[#2D3748]">Subject Code / ID</label>
                <input
                  type="text"
                  name="subjectId"
                  value={formData.subjectId}
                  onChange={handleChange}
                  placeholder="BIO-301"
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                  required
                />
              </div>
            </div>

            {/* 3. Topic and Concepts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#2D3748]">Staff-Assigned Topic</label>
                <input
                  type="text"
                  name="topic"
                  value={formData.topic}
                  onChange={handleChange}
                  placeholder="e.g. Bioreactor Design"
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-[#2D3748]">Key Concepts (Comma separated)</label>
                <input
                  type="text"
                  name="concepts"
                  value={formData.concepts}
                  onChange={handleChange}
                  placeholder="e.g. Oxygen Transfer, Sterilization, Bioreactor Kinetics"
                  className="w-full text-sm font-bold p-3 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                />
              </div>
            </div>

            {/* 4. CLASS & SECTION ASSIGNMENT ENFORCEMENT */}
            <div className="p-5 rounded-2xl bg-[#FFF3D6]/60 border-2 border-[#E2D3A7] space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#8B5E34] uppercase tracking-wide">
                <ShieldCheck className="w-5 h-5 text-[#B7791F]" />
                <span>Class & Section Authorization (Strict Backend Enforcement)</span>
              </div>
              <p className="text-xs text-[#718096]">
                Only students actively registered in the selected Class Year and Sections can see or attend this assessment. All unauthorized requests will be rejected by the authoritative server.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#2D3748]">Class / Academic Year</label>
                  <select
                    name="targetYear"
                    value={formData.targetYear}
                    onChange={handleChange}
                    className="w-full text-sm font-bold p-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                  >
                    <option value="I">1st Year (I)</option>
                    <option value="II">2nd Year (II)</option>
                    <option value="III">3rd Year (III)</option>
                    <option value="IV">4th Year (IV)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#2D3748]">Assigned Section(s) [Multi-Select Supported]</label>
                  <div className="flex items-center gap-3 pt-1">
                    {['A', 'B', 'C', 'D'].map(sec => (
                      <label key={sec} className="flex items-center gap-1.5 text-xs font-bold cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-[#E2D3A7]">
                        <input
                          type="checkbox"
                          checked={formData.targetSections.includes(sec)}
                          onChange={() => toggleSection(sec)}
                          className="rounded text-[#B7791F]"
                        />
                        <span>Section {sec}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. DOCUMENT UPLOAD & KNOWLEDGE ENGINE INTEGRATION */}
            <div className="p-5 rounded-2xl bg-[#FFFDF8] border-2 border-dashed border-[#B7791F] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[#2D3748]">
                  <Upload className="w-5 h-5 text-[#B7791F]" />
                  <span>Document-Grounded Knowledge Ingestion (PDF, DOCX, PPTX, TXT)</span>
                </div>
                {formData.uploadedFileName && (
                  <span className="text-xs font-bold text-[#2F855A] bg-[#E6F4EA] px-2.5 py-1 rounded-md">
                    ✓ {formData.uploadedFileName} Indexed
                  </span>
                )}
              </div>
              <p className="text-xs text-[#718096]">
                Passages from uploaded documents are retrieved and passed into the academic validation engine to ensure questions assess real course notes.
              </p>
              <input
                type="file"
                accept=".pdf,.ppt,.pptx,.doc,.docx,.xlsx,.txt,.md,.csv"
                onChange={handleFileUpload}
                className="w-full text-xs text-[#718096] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#B7791F] file:text-white hover:file:bg-[#975A16] cursor-pointer"
              />
              {uploadStatus.status !== 'idle' && (
                <p className={`text-xs font-medium ${uploadStatus.status === 'error' ? 'text-[#C53030]' : uploadStatus.status === 'indexed' ? 'text-[#2F855A]' : 'text-[#8B5E34]'}`}>
                  {uploadStatus.message}
                </p>
              )}
            </div>

            {/* 6. Question Formats & Bloom's Taxonomy Levels */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#E2D3A7] space-y-2">
                <label className="block text-xs font-bold text-[#2D3748] uppercase">Permitted Question Formats</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {QUESTION_FORMATS.map(fmt => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => toggleFormat(fmt)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all ${
                        formData.questionFormats.includes(fmt)
                          ? 'bg-[#B7791F] text-white border-[#B7791F]'
                          : 'bg-[#FFF8E8] text-[#4A5568] border-[#E2D3A7]'
                      }`}
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#E2D3A7] space-y-2">
                <label className="block text-xs font-bold text-[#2D3748] uppercase">Bloom's Taxonomy Levels</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {BLOOM_LEVELS.map(lvl => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => toggleBloomLevel(lvl)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                        formData.bloomLevels.includes(lvl)
                          ? 'bg-[#8B5E34] text-white border-[#8B5E34]'
                          : 'bg-[#FFF8E8] text-[#4A5568] border-[#E2D3A7]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 7. Duration, Marks, Count & Policies */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#2D3748]">Question Count</label>
                <input
                  type="number"
                  name="questionCount"
                  min="1"
                  max="100"
                  value={formData.questionCount}
                  onChange={handleChange}
                  className="w-full text-sm font-bold p-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#2D3748]">Total Marks</label>
                <input
                  type="number"
                  name="totalMarks"
                  min="10"
                  value={formData.totalMarks}
                  onChange={handleChange}
                  className="w-full text-sm font-bold p-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#2D3748]">Duration (Mins)</label>
                <input
                  type="number"
                  name="durationMinutes"
                  min="5"
                  value={formData.durationMinutes}
                  onChange={handleChange}
                  className="w-full text-sm font-bold p-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#2D3748]">Attempt Limit</label>
                <input
                  type="number"
                  name="attemptLimit"
                  min="1"
                  max="5"
                  value={formData.attemptLimit}
                  onChange={handleChange}
                  className="w-full text-sm font-bold p-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                />
              </div>
            </div>

            {/* 8. Progressive Hints and Disclosure Policy */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-[#E2D3A7]">
                <input
                  type="checkbox"
                  id="allowProgressiveHints"
                  name="allowProgressiveHints"
                  checked={formData.allowProgressiveHints}
                  onChange={handleChange}
                  className="w-4 h-4 text-[#B7791F] rounded"
                />
                <label htmlFor="allowProgressiveHints" className="text-xs font-bold text-[#2D3748] cursor-pointer">
                  Enable Progressive 4-Tier Adaptive Hints Engine (Controlled deductions)
                </label>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#2D3748]">Answer Disclosure Policy</label>
                <select
                  name="answerDisclosurePolicy"
                  value={formData.answerDisclosurePolicy}
                  onChange={handleChange}
                  className="w-full text-xs font-bold p-2.5 rounded-xl bg-[#FFFDF8] border-2 border-[#E2D3A7] text-[#2D3748]"
                >
                  <option value="after_submission">Disclose explanation after student submission</option>
                  <option value="after_close">Disclose only after examination closes</option>
                  <option value="never">Never disclose answer keys (Strict formal viva)</option>
                </select>
              </div>
            </div>

            {/* 8b. Transparent Assessment Integrity & Anti-Cheating Options */}
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#E2D3A7] space-y-2.5">
              <div className="text-xs font-bold text-[#2D3748] uppercase">Transparent Integrity & Variant Settings</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#2D3748] cursor-pointer">
                  <input
                    type="checkbox"
                    name="requireCameraMonitoring"
                    checked={formData.requireCameraMonitoring}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#B7791F] rounded"
                  />
                  <span>Request Explicit Camera Permission Check (Visible Opt-In)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#2D3748] cursor-pointer">
                  <input
                    type="checkbox"
                    name="perStudentVariantMode"
                    checked={formData.perStudentVariantMode}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#B7791F] rounded"
                  />
                  <span>Per-Student Equivalent Question & Option Variants</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#2D3748] cursor-pointer">
                  <input
                    type="checkbox"
                    name="requireFullscreen"
                    checked={formData.requireFullscreen}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#B7791F] rounded"
                  />
                  <span>Record Fullscreen Exit & Window Focus Interruptions</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#2D3748] cursor-pointer">
                  <input
                    type="checkbox"
                    name="allowFollowUpOral"
                    checked={formData.allowFollowUpOral}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#B7791F] rounded"
                  />
                  <span>Enable Follow-Up Oral Defense Prompt for Flagged Reviews</span>
                </label>
              </div>
              <p className="text-[11px] text-[#718096]">
                Note: Browser focus, fullscreen, and camera permission status are recorded transparently as advisory telemetry for human review and never claim detection of external physical devices.
              </p>
            </div>

            {/* Action Buttons: Preview & Publish */}
            <div className="pt-4 flex flex-col sm:flex-row items-center gap-4">
              <button
                type="button"
                onClick={handlePreviewQuestions}
                disabled={previewLoading}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#FFF3D6] hover:bg-[#FFE8A3] text-[#8B5E34] border-2 border-[#E2D3A7] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Eye className="w-4 h-4 text-[#B7791F]" />
                {previewLoading ? 'Synthesizing...' : 'Preview & Validate Questions'}
              </button>

              <button
                type="submit"
                disabled={loading || uploadStatus.status === 'uploading'}
                className="flex-1 w-full py-3.5 rounded-xl bg-[#B7791F] hover:bg-[#975A16] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm sm:text-base font-extrabold shadow-lg shadow-[#B7791F]/25 transition-all cursor-pointer text-center"
              >
                {loading ? (publishStage || 'Publishing Assessment...') : `Publish Viva (${formData.questionCount} Qs to Year ${formData.targetYear} • Sec ${formData.targetSections.join(', ')})`}
              </button>
            </div>

          </form>

        </div>
      </div>

      {/* Staff Pre-Publish Question Preview Modal */}
      {previewModalOpen && (
        <div className="fixed inset-0 bg-[#2D3748]/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FFFCF4] border-2 border-[#E2D3A7] rounded-3xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2D3A7] pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#2D3748]">Pre-Publish Question Validation Preview</h3>
                <p className="text-xs text-[#718096]">Topic: <strong>{formData.topic}</strong> • Subject: <strong>{formData.subject}</strong></p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center cursor-pointer text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {previewQuestions.map((q, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-white border border-[#E2D3A7] space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#B7791F]">Question {idx + 1} ({q.type?.toUpperCase()})</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">✓ Validated</span>
                  </div>
                  <p className="font-semibold text-[#2D3748] text-sm">{q.questionText}</p>
                  
                  {Array.isArray(q.options) && q.options.length > 0 && (
                    <div className="space-y-1 pl-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className={`p-1.5 rounded ${oIdx === q.correctIndex ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-300' : 'text-gray-700'}`}>
                          {String.fromCharCode(65 + oIdx)}. {opt} {oIdx === q.correctIndex && '✓ (Answer Key)'}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-[11px] text-[#718096] bg-amber-50 p-2 rounded border border-amber-200">
                    <strong>Technical Explanation:</strong> {q.explanation}
                  </div>

                  {Array.isArray(q.hints) && q.hints.length > 0 && (
                    <div className="text-[11px] text-gray-600 pl-2">
                      <span className="font-bold">Progressive Hints:</span> {q.hints.join(' | ')}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="btn-primary px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Accept and Continue
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
