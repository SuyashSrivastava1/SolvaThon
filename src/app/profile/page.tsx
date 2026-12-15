"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import {
  getTeamDetails,
  createTeam,
  joinTeam,
  selectProblemStatement,
  submitProject,
  submitFinalProject,
  kickTeamMember,
  leaveTeam
} from "@/actions/team";
import { auth } from "@/lib/firebase/config";
import { signOut } from "firebase/auth";
import Link from "next/link";
import { allProblemStatements } from "@/data/themes";
import { clearParticipantSession, saveParticipantSession } from "@/lib/authSession";

export default function ProfilePage() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  const isLoggingOut = useRef(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [leaveNotice, setLeaveNotice] = useState("");

  const [teamData, setTeamData] = useState<any>(null);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Kick and Leave Team states
  const [kickModal, setKickModal] = useState<{ open: boolean; member: any | null }>({ open: false, member: null });
  const [leaveModal, setLeaveModal] = useState(false);
  const [teamActionLoading, setTeamActionLoading] = useState(false);
  const [teamActionMsg, setTeamActionMsg] = useState("");
  const [teamActionError, setTeamActionError] = useState("");

  // Form states for Team creation/joining
  const [teamName, setTeamName] = useState("");
  const [teamCode, setTeamCode] = useState("");
  const [createStatus, setCreateStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [createMsg, setCreateMsg] = useState("");
  const [joinStatus, setJoinStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [joinMsg, setJoinMsg] = useState("");

  // Track selection
  const [selectedTrack, setSelectedTrack] = useState("");
  const [trackStatus, setTrackStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [trackMsg, setTrackMsg] = useState("");

  // Implementation Type (Hardware vs Software)
  const [implementationType, setImplementationType] = useState<"Hardware" | "Software">("Software");

  // Phase 1: Idea submission
  const [submission, setSubmission] = useState({
    pptUrl: "",
    understanding: "",
    solutionSummary: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [subMsg, setSubMsg] = useState("");
  const [subError, setSubError] = useState("");

  // Phase 2: Final project submission
  const [finalSubmission, setFinalSubmission] = useState({
    finalDocUrl: "",
    finalRepoUrl: "",
    finalDemoUrl: "",
    finalSummary: ""
  });
  const [submittingFinal, setSubmittingFinal] = useState(false);
  const [finalMsg, setFinalMsg] = useState("");
  const [finalError, setFinalError] = useState("");

  const currentPS = allProblemStatements.find(
    (ps) => ps.id === (teamData?.team?.problemStatement || selectedTrack)
  );

  useEffect(() => {
    if (currentPS) {
      if (currentPS.mode === "hardware") {
        setImplementationType("Hardware");
      } else if (currentPS.mode === "software") {
        setImplementationType("Software");
      }
    }
  }, [currentPS]);

  const handleSignOut = async () => {
    isLoggingOut.current = true;
    clearParticipantSession();
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Signout error:", err);
    }
    window.location.replace("/");
  };

  const isIdeaComplete =
    Boolean(submission.pptUrl?.trim()) &&
    Boolean(submission.understanding?.trim()) &&
    Boolean(submission.solutionSummary?.trim()) &&
    Boolean(implementationType);

  const isFinalComplete =
    Boolean(finalSubmission.finalDocUrl?.trim()) &&
    Boolean(finalSubmission.finalRepoUrl?.trim()) &&
    Boolean(finalSubmission.finalSummary?.trim());

  // Lock status helpers
  const isPhase1Submitted = Boolean(teamData?.team?.submittedAt);
  const isPhase1Locked = Boolean(teamData?.team?.isPhase1Locked ?? (isPhase1Submitted && teamData?.team?.phase1Unlocked !== true));
  const isPhase1UnlockedByAdmin = Boolean(isPhase1Submitted && teamData?.team?.phase1Unlocked === true);

  const isPhase2Submitted = Boolean(teamData?.team?.finalSubmittedAt);
  const isPhase2Locked = Boolean(teamData?.team?.isPhase2Locked ?? (isPhase2Submitted && teamData?.team?.phase2Unlocked !== true));
  const isPhase2UnlockedByAdmin = Boolean(isPhase2Submitted && teamData?.team?.phase2Unlocked === true);

  useEffect(() => {
    if (isLoggingOut.current) return;
    if (!loading && !user) {
      router.push("/register");
    } else if (user) {
      if (isAdmin) {
        router.replace("/admin");
        return;
      }
      fetchTeam();
    }
  }, [user, loading, router]);

  const fetchTeam = async () => {
    if (!user) return;
    setFetching(true);
    setFetchError(null);

    let clientToken: string | undefined;
    try {
      clientToken = await user.getIdToken();
      saveParticipantSession(user, clientToken, false);
    } catch (e) {
      console.warn("Could not retrieve token in fetchTeam:", e);
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await getTeamDetails(user.uid, clientToken);
        if (!result.success && result.error === "Participant not found.") {
          router.push("/register");
          setFetching(false);
          return;
        }
        if (result.success) {
          setTeamData(result);
          if (!result.team) {
            setJoinMsg("");
            setJoinStatus("idle");
            setCreateMsg("");
            setCreateStatus("idle");
          } else {
            setTeamActionMsg("");
            setTeamActionError("");
            setLeaveNotice("");
          }
          if (result.team?.problemStatement) {
            setSelectedTrack(result.team.problemStatement);
          }
          if (result.team) {
            if (result.team.implementationType) {
              setImplementationType(result.team.implementationType as "Hardware" | "Software");
            }
            setSubmission({
              pptUrl: result.team.pptUrl || "",
              understanding: result.team.understanding || "",
              solutionSummary: result.team.solutionSummary || ""
            });
            setFinalSubmission({
              finalDocUrl: result.team.finalDocUrl || "",
              finalRepoUrl: result.team.finalRepoUrl || "",
              finalDemoUrl: result.team.finalDemoUrl || "",
              finalSummary: result.team.finalSummary || ""
            });
          }
          setFetching(false);
          return;
        }

        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }

        setFetchError(result.error || "Failed to load team data.");
      } catch (err: any) {
        console.error(`fetchTeam Error (attempt ${attempt + 1}):`, err);
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        setFetchError("Unable to retrieve participant details. Please check your connection.");
      }
    }
    setFetching(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateStatus("loading");
    setCreateMsg("");
    setJoinMsg("");
    setTeamActionMsg("");
    setTeamActionError("");
    setLeaveNotice("");
    const result = await createTeam(user!.uid, teamName);
    if (result.success) {
      setCreateStatus("success");
      setCreateMsg("Team created successfully! Code: " + result.teamCode);
      fetchTeam();
    } else {
      setCreateStatus("error");
      setCreateMsg(result.error || "Failed to create team.");
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinStatus("loading");
    setJoinMsg("");
    setCreateMsg("");
    setTeamActionMsg("");
    setTeamActionError("");
    setLeaveNotice("");
    const result = await joinTeam(user!.uid, teamCode);
    if (result.success) {
      setJoinStatus("success");
      setJoinMsg("Successfully joined the team!");
      fetchTeam();
    } else {
      setJoinStatus("error");
      setJoinMsg(result.error || "Failed to join team.");
    }
  };

  const handleSaveTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrack || isPhase1Locked) return;
    setTrackStatus("loading");
    setTrackMsg("");
    const res = await selectProblemStatement(user!.uid, selectedTrack);
    if (res.success) {
      setTrackStatus("success");
      setTrackMsg("Problem Statement locked successfully!");
      fetchTeam();
    } else {
      setTrackStatus("error");
      setTrackMsg(res.error || "Failed to set problem statement.");
    }
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPhase1Locked) return;
    setSubmitting(true);
    setSubError("");
    setSubMsg("");
    const res = await submitProject(user!.uid, {
      ...submission,
      implementationType,
    });
    if (res.success) {
      setSubMsg("Idea presentation submitted and locked successfully! Ready for jury evaluation.");
      fetchTeam();
    } else {
      setSubError(res.error || "Failed to submit presentation.");
    }
    setSubmitting(false);
  };

  const handleSubmitFinalProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPhase2Locked) return;
    setSubmittingFinal(true);
    setFinalError("");
    setFinalMsg("");
    const res = await submitFinalProject(user!.uid, finalSubmission);
    if (res.success) {
      setFinalMsg("Final project deliverable submitted and locked successfully! Stored for jury evaluation.");
      fetchTeam();
    } else {
      setFinalError(res.error || "Failed to submit final deliverable.");
    }
    setSubmittingFinal(false);
  };

  const handleKickMember = async () => {
    if (!user || !kickModal.member) return;
    setTeamActionLoading(true);
    setTeamActionMsg("");
    setTeamActionError("");
    const res = await kickTeamMember(user.uid, kickModal.member.id);
    setTeamActionLoading(false);
    if (res.success) {
      setTeamActionMsg(res.message || "Member removed successfully.");
      setKickModal({ open: false, member: null });
      fetchTeam();
    } else {
      setTeamActionError(res.error || "Failed to remove member.");
    }
  };

  const handleLeaveTeam = async () => {
    if (!user) return;
    setTeamActionLoading(true);
    setTeamActionMsg("");
    setTeamActionError("");
    const res = await leaveTeam(user.uid);
    setTeamActionLoading(false);
    if (res.success) {
      setLeaveNotice(res.message || "You have left the team.");
      setTeamActionMsg("");
      setLeaveModal(false);
      setJoinMsg("");
      setJoinStatus("idle");
      setCreateMsg("");
      setCreateStatus("idle");
      fetchTeam();
    } else {
      setTeamActionError(res.error || "Failed to leave team.");
    }
  };

  if (loading || fetching) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center text-white px-4">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mb-4"></div>
        <p className="text-white/60 font-mono text-xs tracking-widest uppercase">LOADING PROFILE...</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center text-white px-4">
        <div className="max-w-md w-full bg-white/[0.04] border border-white/10 p-8 rounded-3xl backdrop-blur-2xl text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <span className="material-symbols-outlined text-3xl">warning</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white mb-1">Profile Data Unavailable</h2>
            <p className="text-white/60 text-xs leading-relaxed">{fetchError}</p>
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <button
              onClick={fetchTeam}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              Retry Connection
            </button>
            <Link
              href="/register"
              className="w-full py-3.5 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl text-xs uppercase tracking-wider transition-all"
            >
              Complete Registration
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!teamData || !teamData.participant) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center text-white px-4">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mb-4"></div>
        <p className="text-white/60 font-mono text-xs tracking-widest uppercase">LOADING PROFILE...</p>
      </div>
    );
  }

  const { participant } = teamData;
  const isFinalActive = teamData.submissionPhase === "FINAL";

  return (
    <div className="min-h-screen bg-[#030712] relative text-white font-sans selection:bg-cyan-500/30 py-12 px-4 md:px-8">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none"></div>

      <div className="container mx-auto max-w-5xl relative z-10 space-y-10">

        {/* Navigation & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Back to Portal
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-white/10 hover:bg-red-500/20 hover:text-red-300 text-white/80 rounded-xl text-xs font-semibold transition-all border border-transparent hover:border-red-500/30 flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              Sign Out
            </button>
          </div>
        </div>

        {/* Global Phase Notification Banner */}
        {isFinalActive && (
          <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-teal-500/10 to-cyan-500/20 border border-emerald-500/40 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl shadow-emerald-500/10">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <span className="material-symbols-outlined text-2xl">rocket_launch</span>
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Stage 2: Final Project Submission Phase is Live!</h4>
                <p className="text-xs text-white/70">
                  Phase 2 has been activated. Please submit your final documentation and repository code below.
                </p>
              </div>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-bold uppercase tracking-wider">
              STAGE 2 ACTIVE
            </span>
          </div>
        )}

        {/* Participant Identification Pass */}
        {participant && (
          <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
            <div className="space-y-4 w-full">
              <div className="border-b border-white/10 pb-4">
                <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest">OFFICIAL PARTICIPANT BADGE</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <h1 className="text-2xl md:text-3xl font-black text-white">{participant.fullName}</h1>
                  {participant.gender && (
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${participant.gender === "Female"
                      ? "bg-pink-500/10 border-pink-500/30 text-pink-300"
                      : "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                      }`}>
                      {participant.gender}
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono text-white/50">{participant.emailId}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
                <div className="bg-black/40 p-3.5 rounded-2xl border border-white/10 space-y-0.5">
                  <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider block">Hostel Block</span>
                  <span className="text-sm font-bold text-white block">{participant.hostelBlock}</span>
                </div>
                <div className="bg-black/40 p-3.5 rounded-2xl border border-white/10 space-y-0.5">
                  <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider block">Room Number</span>
                  <span className="text-sm font-bold text-white block">{participant.roomNumber}</span>
                </div>
                <div className="bg-black/40 p-3.5 rounded-2xl border border-white/10 space-y-0.5">
                  <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider block">Mess Caterer</span>
                  <span className="text-sm font-bold text-white block">{participant.messCaterer}</span>
                </div>
                <div className="bg-black/40 p-3.5 rounded-2xl border border-white/10 space-y-0.5">
                  <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider block">Meal Plan</span>
                  <span className="text-sm font-bold text-cyan-400 block">{participant.messType}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Team & Submissions Section */}
        {teamData.hasTeam ? (
          <div className="space-y-10">

            {/* Active Team Cluster Card */}
            <div className="bg-gradient-to-br from-blue-950/30 via-cyan-950/10 to-slate-900/40 border border-cyan-500/30 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-2xl space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-white/10 gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center text-xs font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                    ACTIVE TEAM CLUSTER
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-white">{teamData.team.name}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {teamData.isLeader && teamData.team.teamCode ? (
                    <div className="bg-black/60 border border-cyan-500/30 rounded-2xl p-3 sm:p-4 text-center min-w-[170px] shadow-lg">
                      <p className="text-[10px] uppercase font-mono text-white/50 tracking-widest mb-0.5">TEAM INVITE CODE</p>
                      <div className="flex items-center justify-center gap-2 my-0.5">
                        <p className="font-mono text-2xl font-black tracking-widest text-emerald-400 select-all">
                          {teamData.team.teamCode}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            if (teamData?.team?.teamCode) {
                              navigator.clipboard.writeText(teamData.team.teamCode);
                              setCopiedCode(true);
                              setTimeout(() => setCopiedCode(false), 2000);
                            }
                          }}
                          className="p-1 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-white/60 hover:text-cyan-300 border border-white/10 hover:border-cyan-500/30 transition-all cursor-pointer"
                          title="Copy Team Code"
                        >
                          <span className="material-symbols-outlined text-sm block">
                            {copiedCode ? "check" : "content_copy"}
                          </span>
                        </button>
                      </div>
                      <p className="text-[10px] text-white/40 font-mono">
                        {copiedCode ? (
                          <span className="text-cyan-400 font-bold">Code copied!</span>
                        ) : (
                          `${teamData.team.members.length}/4 Members Joined`
                        )}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-black/60 border border-white/10 rounded-2xl p-3 sm:p-4 text-center min-w-[170px] shadow-lg">
                      <p className="text-[10px] uppercase font-mono text-white/50 tracking-widest mb-0.5">TEAM ROSTER</p>
                      <p className="font-mono text-xl font-bold text-cyan-400 my-1">
                        {teamData.team.members.length} / 4 Members
                      </p>
                      <p className="text-[10px] text-white/40 font-mono">
                        Active Team Cluster
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setTeamActionError("");
                      setTeamActionMsg("");
                      setLeaveModal(true);
                    }}
                    className="px-4 py-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 text-red-300 font-mono text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg shrink-0"
                    title="Leave this team"
                  >
                    <span className="material-symbols-outlined text-base">logout</span>
                    <span>Leave Team</span>
                  </button>
                </div>
              </div>

              {/* Status messages for team actions */}
              {teamActionMsg && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">check_circle</span>
                  <span>{teamActionMsg}</span>
                </div>
              )}
              {teamActionError && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-mono flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">error</span>
                  <span>{teamActionError}</span>
                </div>
              )}

              {/* Roster Members */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {teamData.team.members.map((m: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between bg-black/40 p-3.5 rounded-2xl border border-white/10 group">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center font-mono text-xs text-cyan-400 font-bold shrink-0">
                        0{idx + 1}
                      </div>
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-bold text-sm text-white truncate">{m.name}</p>
                          {m.isLeader && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                              LEADER
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono text-white/40 truncate">{m.isLeader ? "Team Lead" : "Team Member"}</p>
                      </div>
                    </div>

                    {/* Kick Button: Only visible to leader, on other members */}
                    {teamData.isLeader && !m.isLeader && (
                      <button
                        type="button"
                        onClick={() => {
                          setTeamActionError("");
                          setTeamActionMsg("");
                          setKickModal({ open: true, member: m });
                        }}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/25 border border-red-500/20 hover:border-red-500/40 text-red-400 hover:text-red-300 transition-all shrink-0 cursor-pointer ml-2"
                        title={`Remove ${m.name} from team`}
                      >
                        <span className="material-symbols-outlined text-sm block">person_remove</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ═════════ VIEW 1: PHASE 1 (IDEA SUBMISSION & TRACK SELECTION) ═════════ */}
            {teamData.isLeader && !isFinalActive && (
              <div className="space-y-8 animate-fadeIn">
                {/* Problem Statement Track Selection */}
                <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl space-y-6">
                  <div className="border-b border-white/10 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                        PROTOCOL: TRACK ALLOCATION
                      </div>
                      <h3 className="text-xl font-bold text-white">Select Your Problem Statement</h3>
                    </div>
                    {teamData.team.problemStatement && (
                      <span className={`px-3.5 py-1 rounded-full text-xs font-mono font-semibold ${isPhase1Locked
                        ? "bg-amber-500/20 border border-amber-500/30 text-amber-300"
                        : "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400"
                        }`}>
                        {isPhase1Locked ? `🔒 TRACK LOCKED: ${currentPS ? `PS ${currentPS.psNumber} • ${currentPS.track}` : teamData.team.problemStatement}` : `✓ TRACK SELECTED: ${currentPS ? `PS ${currentPS.psNumber} • ${currentPS.track}` : teamData.team.problemStatement}`}
                      </span>
                    )}
                  </div>

                  <form onSubmit={handleSaveTrack} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {allProblemStatements.map((ps) => {
                        const isSelected = selectedTrack === ps.id;
                        return (
                          <div
                            key={ps.id}
                            onClick={() => {
                              if (!isPhase1Locked) setSelectedTrack(ps.id);
                            }}
                            className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-3 ${isPhase1Locked ? "cursor-not-allowed" : "cursor-pointer"
                              } ${isSelected
                                ? "bg-cyan-500/10 border-cyan-500 shadow-xl shadow-cyan-500/10 ring-1 ring-cyan-500/50"
                                : isPhase1Locked
                                  ? "bg-black/20 border-white/5 opacity-50"
                                  : "bg-black/30 border-white/10 hover:border-white/20 hover:bg-white/[0.02]"
                              }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-cyan-400">
                                PS {ps.psNumber} • {ps.track}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${ps.mode === "hardware"
                                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                                  : ps.mode === "software"
                                    ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
                                    : "bg-purple-500/10 border-purple-500/30 text-purple-300"
                                  }`}>
                                  {ps.mode === "hardware" ? "Hardware Only" : ps.mode === "software" ? "Software Only" : "Hardware / Software"}
                                </span>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-bold text-sm text-white mb-1">{ps.title}</h4>
                              <p className="text-xs text-white/60 leading-relaxed line-clamp-2">{ps.description}</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {ps.tags.map((t, idx) => (
                                <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/50">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-end pt-3 border-t border-white/5">
                      {isPhase1Locked ? (
                        <div className="px-5 py-2.5 bg-white/5 border border-white/10 text-white/40 font-mono text-xs rounded-xl flex items-center gap-2 cursor-not-allowed">
                          <span className="material-symbols-outlined text-sm">lock</span>
                          <span>Track Locked with Idea Submission</span>
                        </div>
                      ) : (
                        <button
                          type="submit"
                          disabled={!selectedTrack || trackStatus === "loading"}
                          className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
                        >
                          {trackStatus === "loading" ? "Locking Track..." : "Confirm Problem Statement"}
                        </button>
                      )}
                    </div>

                    {trackMsg && (
                      <div className={`p-3.5 rounded-xl text-center text-xs font-mono ${trackStatus === "error" ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                        {trackMsg}
                      </div>
                    )}
                  </form>

                  <p className="text-[10px] text-white/45 leading-relaxed pt-1">
                    A reimbursement of actual project-related hardware expenses, subject to a maximum cap of ₹5,000 per team, will be provided to the three selected teams upon submission of valid purchase bills and approval by the organizing committee.
                  </p>
                </div>

                {/* Phase 1: Presentation & Abstract Submission Form */}
                <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl space-y-6">
                  <div className="border-b border-white/10 pb-4 space-y-1">
                    <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                      STAGE 01: IDEA &amp; ABSTRACT SUBMISSION
                    </div>
                    <h3 className="text-xl font-bold text-white">Idea &amp; Presentation Submission</h3>
                    <p className="text-xs text-white/60">
                      Submit your team presentation link, problem statement understanding, and solution architecture.
                    </p>
                  </div>

                  {/* Submission Status & Lock Banners */}
                  {isPhase1Locked && (
                    <div className="space-y-3">
                      <div className="p-4 md:p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono shadow-lg shadow-amber-500/5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
                            <span className="material-symbols-outlined text-2xl">lock</span>
                          </div>
                          <div>
                            <span className="font-bold text-white text-sm block">Stage 1 Submission Locked</span>
                            <span className="text-white/70">
                              Recorded on {new Date(teamData.team.submittedAt).toLocaleString()}. Submissions are locked and cannot be edited.
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {submission.pptUrl && (
                            <a
                              href={submission.pptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-mono text-xs font-bold transition-all flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-sm">open_in_new</span>
                              <span>View Slides ↗</span>
                            </a>
                          )}
                          <span className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-xs font-bold uppercase shrink-0 border border-amber-500/30">
                            🔒 Locked
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-amber-300/80 font-mono bg-amber-500/5 border border-amber-500/20 p-3 rounded-xl flex items-center gap-2">
                        <span className="material-symbols-outlined text-base text-amber-400">info</span>
                        <span>Your team&apos;s submission is locked and cannot be changed. Please contact the hackathon administration if you require assistance.</span>
                      </p>
                    </div>
                  )}

                  {isPhase1UnlockedByAdmin && (
                    <div className="p-4 md:p-5 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono shadow-lg shadow-cyan-500/10">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0">
                          <span className="material-symbols-outlined text-2xl">lock_open</span>
                        </div>
                        <div>
                          <span className="font-bold text-white text-sm block">🔓 Submission Unlocked</span>
                          <span className="text-cyan-200/80">
                            Your submission page has been unlocked. You can now update your presentation link and abstract. Note: Submitting will lock your changes again.
                          </span>
                        </div>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold uppercase shrink-0 border border-cyan-500/40">
                        UNLOCKED FOR EDITING
                      </span>
                    </div>
                  )}

                  {!isPhase1Submitted && (
                    <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-cyan-300">
                      <div className="flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-xl">info</span>
                        <span>Once submitted, your presentation and abstract will be locked and cannot be changed.</span>
                      </div>
                      <span className="uppercase font-bold tracking-wider px-2.5 py-0.5 bg-cyan-500/20 rounded">
                        SUBMISSION EDITABLE
                      </span>
                    </div>
                  )}

                  <form onSubmit={handleSubmitProject} className="space-y-5">
                    {/* Implementation Type Selection */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                        Implementation Type <span className="text-cyan-400">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-3 max-w-md">
                        <button
                          type="button"
                          disabled={currentPS?.mode === "software"}
                          onClick={() => setImplementationType("Hardware")}
                          className={`py-2.5 px-4 rounded-xl font-mono text-xs font-bold border transition-all flex items-center justify-center gap-2 ${implementationType === "Hardware"
                            ? "bg-amber-500/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/50"
                            : currentPS?.mode === "software"
                              ? "bg-white/[0.02] border-white/5 text-white/20 cursor-not-allowed opacity-40"
                              : "bg-black/40 border-white/10 text-white/60 hover:text-white hover:border-white/30 cursor-pointer"
                            }`}
                        >
                          <span className="material-symbols-outlined text-base">memory</span>
                          <span>Hardware</span>
                        </button>

                        <button
                          type="button"
                          disabled={currentPS?.mode === "hardware"}
                          onClick={() => setImplementationType("Software")}
                          className={`py-2.5 px-4 rounded-xl font-mono text-xs font-bold border transition-all flex items-center justify-center gap-2 ${implementationType === "Software"
                            ? "bg-blue-500/20 border-blue-500 text-blue-300 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500/50"
                            : currentPS?.mode === "hardware"
                              ? "bg-white/[0.02] border-white/5 text-white/20 cursor-not-allowed opacity-40"
                              : "bg-black/40 border-white/10 text-white/60 hover:text-white hover:border-white/30 cursor-pointer"
                            }`}
                        >
                          <span className="material-symbols-outlined text-base">code</span>
                          <span>Software</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                        Presentation / PPT Link <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="url"
                        required
                        disabled={isPhase1Locked}
                        value={submission.pptUrl}
                        onChange={(e) => setSubmission({ ...submission, pptUrl: e.target.value })}
                        placeholder="https://docs.google.com/presentation/d/... or Canva / Drive link"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-cyan-500/50 outline-none font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                        Understanding of Problem Statement <span className="text-cyan-400">*</span>
                      </label>
                      <textarea
                        required
                        rows={3}
                        disabled={isPhase1Locked}
                        value={submission.understanding}
                        onChange={(e) => setSubmission({ ...submission, understanding: e.target.value })}
                        placeholder="Explain your team's understanding of the core issues and technical constraints..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-cyan-500/50 outline-none font-mono text-sm leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                        Proposed Solution Architecture <span className="text-cyan-400">*</span>
                      </label>
                      <textarea
                        required
                        rows={3}
                        disabled={isPhase1Locked}
                        value={submission.solutionSummary}
                        onChange={(e) => setSubmission({ ...submission, solutionSummary: e.target.value })}
                        placeholder="Outline your tech stack, system architecture, and novelty of your idea..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-cyan-500/50 outline-none font-mono text-sm leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div className="pt-2 flex justify-end">
                      {isPhase1Locked ? (
                        <div className="flex items-center gap-2 px-6 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white/40 font-mono text-xs font-bold uppercase cursor-not-allowed">
                          <span className="material-symbols-outlined text-base">lock</span>
                          <span>Submission Locked</span>
                        </div>
                      ) : (
                        <button
                          type="submit"
                          disabled={!isIdeaComplete || submitting}
                          className={`px-8 py-3.5 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 ${!isIdeaComplete || submitting
                            ? "bg-white/10 text-white/40 cursor-not-allowed border border-white/5"
                            : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20 cursor-pointer"
                            }`}
                        >
                          {submitting ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                              <span>Saving &amp; Locking...</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-lg">cloud_upload</span>
                              <span>{isPhase1UnlockedByAdmin ? "Update & Re-lock Idea Submission" : "Submit Idea Deliverable"}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {subMsg && (
                      <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono text-center rounded-xl">
                        {subMsg}
                      </div>
                    )}
                    {subError && (
                      <div className="p-3.5 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono text-center rounded-xl">
                        {subError}
                      </div>
                    )}
                  </form>
                </div>
              </div>
            )}

            {/* ═════════ VIEW 2: PHASE 2 (FINAL PROJECT SUBMISSION PAGE) ═════════ */}
            {teamData.isLeader && isFinalActive && (
              <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl space-y-6 animate-fadeIn">
                <div className="border-b border-white/10 pb-4 space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest font-semibold">
                    STAGE 02: FINAL PROJECT DELIVERABLE SUBMISSION
                  </div>
                  <h3 className="text-2xl font-extrabold text-white">Final Project Submission Portal</h3>
                  <p className="text-xs text-white/60">
                    Submit your final project documentation, source code repository, and working demonstration for final judging.
                  </p>
                </div>

                {/* Phase 2 Submission Status & Lock Banners */}
                {isPhase2Locked && (
                  <div className="space-y-3">
                    <div className="p-4 md:p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono shadow-lg shadow-amber-500/5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
                          <span className="material-symbols-outlined text-2xl">lock</span>
                        </div>
                        <div>
                          <span className="font-bold text-white text-sm block">Stage 2 Final Project Deliverables Locked</span>
                          <span className="text-white/70">
                            Recorded on {new Date(teamData.team.finalSubmittedAt).toLocaleString()}. Final deliverables are locked for jury review.
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {teamData.team.finalDocUrl && (
                          <a
                            href={teamData.team.finalDocUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded text-[11px] underline"
                          >
                            View Document ↗
                          </a>
                        )}
                        {teamData.team.finalRepoUrl && (
                          <a
                            href={teamData.team.finalRepoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded text-[11px] underline"
                          >
                            View Code Repo ↗
                          </a>
                        )}
                        <span className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-xs font-bold uppercase shrink-0 border border-amber-500/30">
                          🔒 Locked
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-amber-300/80 font-mono bg-amber-500/5 border border-amber-500/20 p-3 rounded-xl flex items-center gap-2">
                      <span className="material-symbols-outlined text-base text-amber-400">info</span>
                      <span>Only an Admin can unlock your final project submission page if you require revisions. Please contact the hackathon administration to request an unlock.</span>
                    </p>
                  </div>
                )}

                {isPhase2UnlockedByAdmin && (
                  <div className="p-4 md:p-5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono shadow-lg shadow-emerald-500/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
                        <span className="material-symbols-outlined text-2xl">lock_open</span>
                      </div>
                      <div>
                        <span className="font-bold text-white text-sm block">🔓 Final Submission Unlocked by Admin</span>
                        <span className="text-emerald-200/80">
                          An Admin has unlocked your submission page. You can now update your document, code repository, and demo. Note: Submitting will lock your changes again.
                        </span>
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-xs font-bold uppercase shrink-0 border border-emerald-500/40">
                      UNLOCKED FOR EDITING
                    </span>
                  </div>
                )}

                {!isPhase2Submitted && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-emerald-400">
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-xl">info</span>
                      <span>Note: Once submitted, your final deliverables will be locked and cannot be changed.</span>
                    </div>
                    <span className="uppercase font-bold tracking-wider px-2.5 py-0.5 bg-emerald-500/20 rounded">
                      DELIVERABLES EDITABLE
                    </span>
                  </div>
                )}

                <form onSubmit={handleSubmitFinalProject} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                      Final Project Document Link <span className="text-emerald-400">*</span>
                    </label>
                    <input
                      type="url"
                      required
                      disabled={isPhase2Locked}
                      value={finalSubmission.finalDocUrl}
                      onChange={(e) => setFinalSubmission({ ...finalSubmission, finalDocUrl: e.target.value })}
                      placeholder="https://docs.google.com/document/d/... or Drive PDF / Notion Report"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-emerald-500/50 outline-none font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <p className="text-[11px] text-white/40 font-mono">
                      Must be accessible by jury (ensure view permissions are enabled on Google Drive).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                        GitHub / Source Code Repository <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="url"
                        required
                        disabled={isPhase2Locked}
                        value={finalSubmission.finalRepoUrl}
                        onChange={(e) => setFinalSubmission({ ...finalSubmission, finalRepoUrl: e.target.value })}
                        placeholder="https://github.com/organization/repo"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-cyan-500/50 outline-none font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                        Live Demo / Video Pitch URL <span className="text-white/40 text-[10px]">(Optional)</span>
                      </label>
                      <input
                        type="url"
                        disabled={isPhase2Locked}
                        value={finalSubmission.finalDemoUrl}
                        onChange={(e) => setFinalSubmission({ ...finalSubmission, finalDemoUrl: e.target.value })}
                        placeholder="https://youtu.be/... or deployed Vercel URL"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-cyan-500/50 outline-none font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                      Executive Technical Summary &amp; Implementation Highlights <span className="text-emerald-400">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      disabled={isPhase2Locked}
                      value={finalSubmission.finalSummary}
                      onChange={(e) => setFinalSubmission({ ...finalSubmission, finalSummary: e.target.value })}
                      placeholder="Detail your engineering progress, hardware/software stack, how you tested your solution, and future roadmap..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-emerald-500/50 outline-none font-mono text-sm leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    {isPhase2Locked ? (
                      <div className="flex items-center gap-2 px-6 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white/40 font-mono text-xs font-bold uppercase cursor-not-allowed">
                        <span className="material-symbols-outlined text-base">lock</span>
                        <span>Final Submission Locked</span>
                      </div>
                    ) : (
                      <button
                        type="submit"
                        disabled={!isFinalComplete || submittingFinal}
                        className={`px-9 py-4 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 ${!isFinalComplete || submittingFinal
                          ? "bg-white/10 text-white/40 cursor-not-allowed border border-white/5"
                          : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black shadow-xl shadow-emerald-500/20 cursor-pointer"
                          }`}
                      >
                        {submittingFinal ? (
                          <>
                            <span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin"></span>
                            <span>Uploading &amp; Locking...</span>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-xl">rocket_launch</span>
                            <span>{isPhase2UnlockedByAdmin ? "Update & Re-lock Final Project" : "Submit Final Project"}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {finalMsg && (
                    <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono text-center rounded-xl">
                      {finalMsg}
                    </div>
                  )}
                  {finalError && (
                    <div className="p-3.5 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono text-center rounded-xl">
                      {finalError}
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* ═════════ VIEW 3: NON-LEADER MEMBER DASHBOARD VIEW ═════════ */}
            {!teamData.isLeader && (
              <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl text-center space-y-6 animate-fadeIn">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/10">
                  <span className="material-symbols-outlined text-3xl">verified_user</span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Team Member Dashboard</h3>
                  <p className="text-sm text-white/60 max-w-lg mx-auto">
                    Submissions are managed exclusively by your team leader, <strong className="text-cyan-400">{teamData.leaderName || "Team Leader"}</strong>.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  {teamData.team.problemStatement ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-semibold">
                      <span className="material-symbols-outlined text-base">task_alt</span>
                      Assigned Track: {currentPS ? `PS ${currentPS.psNumber} • ${currentPS.track}` : teamData.team.problemStatement}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-semibold">
                      <span className="material-symbols-outlined text-base">pending</span>
                      Track Selection Pending by Team Leader
                    </span>
                  )}

                  {teamData.team.submittedAt && (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold">
                      <span className="material-symbols-outlined text-base">task_alt</span>
                      Stage 1: {isPhase1Locked ? "Submission Locked 🔒" : "Submission Recorded 🔓"}
                    </span>
                  )}

                  {teamData.team.finalSubmittedAt && (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-semibold">
                      <span className="material-symbols-outlined text-base">verified</span>
                      Stage 2: {isPhase2Locked ? "Final Project Locked 🔒" : "Final Project Submitted 🔓"}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Not in a team yet: Create or Join */
          <div className="grid md:grid-cols-2 gap-8">
            {leaveNotice && (
              <div className="md:col-span-2 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono flex items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base">info</span>
                  <span>{leaveNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLeaveNotice("")}
                  className="text-white/60 hover:text-white transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            )}
            {/* Create Team */}
            <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <span className="material-symbols-outlined text-2xl">add_circle</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1 text-white">Create a New Team</h3>
                  <p className="text-white/60 text-xs leading-relaxed">
                    Form a new team cluster, receive your unique 6-character team invite code, and invite up to 3 hostellite peers.
                  </p>
                </div>

                <form onSubmit={handleCreate} className="space-y-3.5 pt-1">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                      Team Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CyberVanguard"
                      required
                      value={teamName}
                      onChange={(e) => {
                        setTeamName(e.target.value);
                        if (createMsg) setCreateMsg("");
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 font-sans text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={createStatus === "loading"}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50 cursor-pointer text-xs uppercase tracking-wider"
                  >
                    {createStatus === "loading" ? "Creating Team..." : "Create Team Cluster"}
                  </button>

                  {createMsg && (
                    <div
                      className={`text-center p-3 rounded-xl border text-xs font-mono font-medium ${createStatus === "error"
                        ? "bg-red-500/10 border-red-500/20 text-red-400"
                        : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        }`}
                    >
                      {createMsg}
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* Join Team */}
            <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <span className="material-symbols-outlined text-2xl">group_add</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-1 text-white">Join Existing Team</h3>
                  <p className="text-white/60 text-xs leading-relaxed">
                    Enter the 6-character alphanumeric Team Code provided by your team lead to join their cluster.
                  </p>
                </div>

                <form onSubmit={handleJoin} className="space-y-3.5 pt-1">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                      6-Character Team Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. AB12CD"
                      required
                      maxLength={6}
                      value={teamCode}
                      onChange={(e) => {
                        setTeamCode(e.target.value.toUpperCase());
                        if (joinMsg) setJoinMsg("");
                      }}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-mono tracking-widest text-lg uppercase text-center"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={joinStatus === "loading"}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 cursor-pointer text-xs uppercase tracking-wider"
                  >
                    {joinStatus === "loading" ? "Joining Team..." : "Join Team"}
                  </button>

                  {joinMsg && (
                    <div
                      className={`text-center p-3 rounded-xl border text-xs font-mono font-medium ${joinStatus === "error"
                        ? "bg-red-500/10 border-red-500/20 text-red-400"
                        : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        }`}
                    >
                      {joinMsg}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Kick Member Confirmation Modal */}
      {kickModal.open && kickModal.member && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0b0f19] border border-red-500/30 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-5 animate-scaleIn">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                <span className="material-symbols-outlined text-2xl">person_remove</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Remove Team Member?</h3>
                <p className="text-xs text-white/50 font-mono">CONFIRMATION REQUIRED</p>
              </div>
            </div>

            <div className="bg-black/50 border border-white/10 rounded-2xl p-4 space-y-2">
              <p className="text-sm text-white/90">
                Are you sure you want to remove <strong className="text-red-300">{kickModal.member.name}</strong> from the team?
              </p>
              <p className="text-xs text-white/50 leading-relaxed">
                They will immediately be unlinked from this team cluster and can join or create another team.
              </p>
            </div>

            {teamActionError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 text-xs rounded-xl font-mono">
                {teamActionError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={teamActionLoading}
                onClick={() => setKickModal({ open: false, member: null })}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white font-medium text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={teamActionLoading}
                onClick={handleKickMember}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-red-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {teamActionLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <span className="material-symbols-outlined text-sm">person_remove</span>
                )}
                <span>Remove Member</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leave Team Confirmation Modal */}
      {leaveModal && teamData?.team && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0b0f19] border border-red-500/30 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-5 animate-scaleIn">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                <span className="material-symbols-outlined text-2xl">logout</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Leave Team?</h3>
                <p className="text-xs text-white/50 font-mono">TEAM MEMBERSHIP ACTION</p>
              </div>
            </div>

            <div className="bg-black/50 border border-white/10 rounded-2xl p-4 space-y-2">
              {teamData.isLeader ? (
                teamData.team.members.length > 1 ? (
                  <>
                    <p className="text-sm text-white/90">
                      You are currently the <strong className="text-amber-300">Team Leader</strong> of <strong className="text-cyan-300">{teamData.team.name}</strong>.
                    </p>
                    <p className="text-xs text-amber-200/80 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl leading-relaxed">
                      Notice: If you leave, team leadership will automatically be randomly allocated to one of your remaining teammates.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-white/90">
                      You are the <strong className="text-amber-300">only member</strong> in <strong className="text-cyan-300">{teamData.team.name}</strong>.
                    </p>
                    <p className="text-xs text-red-200/80 bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl leading-relaxed">
                      Warning: Leaving will permanently disband and delete this team.
                    </p>
                  </>
                )
              ) : (
                <>
                  <p className="text-sm text-white/90">
                    Are you sure you want to leave team <strong className="text-cyan-300">{teamData.team.name}</strong>?
                  </p>
                  <p className="text-xs text-white/50 leading-relaxed">
                    You will be removed from this team and can join another team with an invite code or create a new team.
                  </p>
                </>
              )}
            </div>

            {teamActionError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 text-xs rounded-xl font-mono">
                {teamActionError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={teamActionLoading}
                onClick={() => setLeaveModal(false)}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white font-medium text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={teamActionLoading}
                onClick={handleLeaveTeam}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-red-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {teamActionLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <span className="material-symbols-outlined text-sm">logout</span>
                )}
                <span>Yes, Leave Team</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
