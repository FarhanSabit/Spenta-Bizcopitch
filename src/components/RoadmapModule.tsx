import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckSquare,
  FolderLock,
  Layers,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import {
  FUSION_LAYER_TECH_SPECS,
  UNIFIED_SAFE_TERMS,
  formatSsotCurrency,
} from '../data/unifiedSsotData';
import { SERVER_TIERS, SPENTA_APPS, ServerTierId } from '../data/spentaManifest';
import { CoreLayerId, useStack } from '../store/StackContext';
import { SpentaThemeView } from './SpentaThemeView';
import {
  DEFAULT_LAYER_STATUS_CONFIGS,
  LayerIntegrationStatus,
  LayerIntegrationStatusMatrix,
  getInitialLayerStatuses,
  getStatusCompletionScore,
} from './roadmap/LayerIntegrationStatusMatrix';

export type RoadmapMilestoneStatus = 'Completed' | 'In Progress' | 'Scheduled';
export type RoadmapPhaseHorizonId = 'all' | 'Q1–Q2' | 'Q3–Q4' | 'FY2028' | 'FY2029–FY2031';

export interface RoadmapMilestoneSpec {
  id: string;
  code: string;
  quarter: Exclude<RoadmapPhaseHorizonId, 'all'>;
  horizonLabel: string;
  title: string;
  status: RoadmapMilestoneStatus;
  baselineProgressPct: number;
  layers: CoreLayerId[];
  primaryLayer: CoreLayerId;
  safeAllocationTranche: string;
  allocatedBudgetUsd: number;
  minServerTier: ServerTierId;
  targetKpi: string;
  verificationGate: string;
  stackAppIds: string[];
  deliverables: {
    id: string;
    label: string;
    layer: CoreLayerId;
    defaultDone: boolean;
  }[];
}

export const SPENTA_ROADMAP_MILESTONES: RoadmapMilestoneSpec[] = [
  {
    id: 'ms-q1-enclave-boot',
    code: 'M01',
    quarter: 'Q1–Q2',
    horizonLabel: 'Foundation & Enclave Core',
    title: 'Air-Gapped Tier 1–4 Enclave & TPM 2.0 Hardware Attestation',
    status: 'Completed',
    baselineProgressPct: 100,
    layers: ['L1', 'L2'],
    primaryLayer: 'L1',
    safeAllocationTranche: 'Dedicated GPU Nodes & 18-Month Operating Runway (25%)',
    allocatedBudgetUsd: 65000,
    minServerTier: 3,
    targetKpi: '99.99% enclave boot attestation · <4ms IMU/MQTT ingest latency',
    verificationGate: 'FIPS 140-3 Hardware Root & AMD SEV-SNP memory isolation verified',
    stackAppIds: ['cyber_sla', 'baas_ev'],
    deliverables: [
      {
        id: 'd-m01-1',
        label: 'Zero-copy USB4/PCIe Gen5 sensor ring buffer & gRPC TPM attestation',
        layer: 'L1',
        defaultDone: true,
      },
      {
        id: 'd-m01-2',
        label: 'Refurbished 4× RTX 3090 (Tier 3) & L40S (Tier 1) confidential compute nodes',
        layer: 'L2',
        defaultDone: true,
      },
      {
        id: 'd-m01-3',
        label: '80-station BaaS EV telemetry sub-second MQTT broker validation',
        layer: 'L1',
        defaultDone: true,
      },
    ],
  },
  {
    id: 'ms-q2-primeocr-hitl',
    code: 'M02',
    quarter: 'Q1–Q2',
    horizonLabel: 'Foundation & Enclave Core',
    title: 'PrimeOCR v2 Hybrid Vision Pipeline & 0.88 OPA HITL Governance Gate',
    status: 'Completed',
    baselineProgressPct: 100,
    layers: ['L2', 'L3', 'L5'],
    primaryLayer: 'L3',
    safeAllocationTranche: 'Productize Fusion IP SDKs & SaaS Packaging (40%)',
    allocatedBudgetUsd: 85000,
    minServerTier: 3,
    targetKpi: '450% Prime Bank 3-Yr ROI verified · <30s KYC form extraction',
    verificationGate: '0 bytes external cloud PII egress · 100% immutable OPA audit trail',
    stackAppIds: ['icr_ops', 'genai_bi', 'cyber_sla'],
    deliverables: [
      {
        id: 'd-m02-1',
        label: 'Self-hosted LLaMA 3.2 Vision + LayoutLMv3 TensorRT-LLM inference engine',
        layer: 'L2',
        defaultDone: true,
      },
      {
        id: 'd-m02-2',
        label: 'Air-gapped PostgreSQL pgvector knowledge mesh with deterministic OCR routing',
        layer: 'L3',
        defaultDone: true,
      },
      {
        id: 'd-m02-3',
        label: 'Strict OPA (>=0.88 HITL confidence gate) escalation & audit ledger',
        layer: 'L5',
        defaultDone: true,
      },
    ],
  },
  {
    id: 'ms-q3-fusion-sdk',
    code: 'M03',
    quarter: 'Q3–Q4',
    horizonLabel: 'Productized SDKs & APAC Scale',
    title: 'Self-Serve Multi-Tenant PrimeOCR SDK & Procedural VR Cleanroom LMS',
    status: 'In Progress',
    baselineProgressPct: 74,
    layers: ['L3', 'L4', 'L5'],
    primaryLayer: 'L4',
    safeAllocationTranche: 'Productize Fusion IP SDKs & SaaS Packaging (40%)',
    allocatedBudgetUsd: 115000,
    minServerTier: 2,
    targetKpi: '3.2× faster cleanroom operator certification · -96% protocol error rate',
    verificationGate: 'OpenXR 90fps deterministic physics & REST/Python developer SDK portal',
    stackAppIds: ['spatial_xr', 'workflow_ai', 'icr_ops'],
    deliverables: [
      {
        id: 'd-m03-1',
        label: 'Turnkey REST/Python PrimeOCR developer portal & containerized Helm charts',
        layer: 'L3',
        defaultDone: true,
      },
      {
        id: 'd-m03-2',
        label: 'UE5 cleanroom & surgical VR digital twin with GMP SOP compliance scoring',
        layer: 'L4',
        defaultDone: true,
      },
      {
        id: 'd-m03-3',
        label: 'Multi-agent SOP supervisor connecting VR telemetry to L5 compliance rules',
        layer: 'L5',
        defaultDone: false,
      },
    ],
  },
  {
    id: 'ms-q4-voice-erp',
    code: 'M04',
    quarter: 'Q3–Q4',
    horizonLabel: 'Productized SDKs & APAC Scale',
    title: 'Multilingual WhatsApp Voice ERP & Dual-Shore Enterprise Enclaves',
    status: 'In Progress',
    baselineProgressPct: 68,
    layers: ['L5', 'L6', 'L3'],
    primaryLayer: 'L6',
    safeAllocationTranche: 'Global Enterprise Sales & Business Development (35%)',
    allocatedBudgetUsd: 95000,
    minServerTier: 2,
    targetKpi: '8 enterprise pilots closed across Sydney, San Jose & Dhaka · <120ms UI TTI',
    verificationGate: 'Bengali/English voice intent accuracy >=94.5% under 0.88 HITL threshold',
    stackAppIds: ['voice_ai', 'mis_erp', 'healthcare_erp'],
    deliverables: [
      {
        id: 'd-m04-1',
        label: 'Bengali/English conversational WhatsApp Voice ERP dispatch & ledger sync',
        layer: 'L6',
        defaultDone: true,
      },
      {
        id: 'd-m04-2',
        label: 'Apollo JMI hospital indoor BLE wayfinding & automated triage kiosk integration',
        layer: 'L6',
        defaultDone: true,
      },
      {
        id: 'd-m04-3',
        label: 'Sydney & San Jose regulated enterprise procurement onboarding playbooks',
        layer: 'L5',
        defaultDone: false,
      },
    ],
  },
  {
    id: 'ms-fy28-wearable-xr',
    code: 'M05',
    quarter: 'FY2028',
    horizonLabel: 'Physical AI & Wearable Ingest',
    title: 'Smart-Glasses Edge Ingest SDK & Bi-Directional SCADA Digital Twins',
    status: 'Scheduled',
    baselineProgressPct: 35,
    layers: ['L1', 'L2', 'L4', 'L6'],
    primaryLayer: 'L4',
    safeAllocationTranche: 'Global Enterprise Sales & Business Development (35%)',
    allocatedBudgetUsd: 80000,
    minServerTier: 1,
    targetKpi: '$60K+ platform MRR · <18MB WebAR payloads · 60–90 FPS spatial stream',
    verificationGate: 'Android XR & smart-glasses live RGB/depth stream into L2 edge inference',
    stackAppIds: ['spatial_xr', 'branding_geo', 'voice_ai'],
    deliverables: [
      {
        id: 'd-m05-1',
        label: 'Wearable RGB + LiDAR depth stream bridge for Android XR & smart eyewear',
        layer: 'L1',
        defaultDone: true,
      },
      {
        id: 'd-m05-2',
        label: 'Bi-directional MQTT/SCADA factory digital twin synchronization in UE5/WebGPU',
        layer: 'L4',
        defaultDone: false,
      },
      {
        id: 'd-m05-3',
        label: 'Hands-free field technician spatial HUD overlaid with L6 voice copilot',
        layer: 'L6',
        defaultDone: false,
      },
    ],
  },
  {
    id: 'ms-fy29-sovereign-mesh',
    code: 'M06',
    quarter: 'FY2029–FY2031',
    horizonLabel: 'Global Sovereign Mesh & IP Royalties',
    title: 'Federated Multi-Region Sovereign AI Mesh & Passive 3D/Dataset IP Scale',
    status: 'Scheduled',
    baselineProgressPct: 20,
    layers: ['L2', 'L3', 'L4', 'L5', 'L6'],
    primaryLayer: 'L5',
    safeAllocationTranche: 'Dedicated GPU Nodes & 18-Month Operating Runway (25%)',
    allocatedBudgetUsd: 60000,
    minServerTier: 1,
    targetKpi: '$5.85M–$9.60M annual revenue scale · 70%+ blended SaaS & IP gross margin',
    verificationGate: 'Zero-trust cross-enclave federated learning with hardware TEE attestation',
    stackAppIds: ['icr_ops', 'genai_bi', 'spatial_xr', 'mis_erp', 'cyber_sla'],
    deliverables: [
      {
        id: 'd-m06-1',
        label: 'Federated enclave weight updates across bank & hospital nodes without raw data egress',
        layer: 'L2',
        defaultDone: false,
      },
      {
        id: 'd-m06-2',
        label: 'Autonomous 8-agent enterprise orchestration across ERP, treasury, and supply chain',
        layer: 'L5',
        defaultDone: false,
      },
      {
        id: 'd-m06-3',
        label: 'Epic Fab 3D simulation library & annotated OCR dataset royalty syndication (84–95% GM)',
        layer: 'L4',
        defaultDone: true,
      },
    ],
  },
];

const ORDERED_LAYERS: CoreLayerId[] = ['L6', 'L5', 'L4', 'L3', 'L2', 'L1'];

interface RoadmapModuleProps {
  embedded?: boolean;
}

export function RoadmapModule({ embedded = false }: RoadmapModuleProps) {
  const {
    selectedIds,
    stackMetrics,
    coreLayerConfigs,
    currency,
    setCurrency,
    investorCalculatorState,
    navigateToItem,
    loadCaseStudyStack,
    setDataRoomOpen,
    openContactModal,
  } = useStack();

  const fxRate = investorCalculatorState.fxRate;

  const [selectedLayerFilter, setSelectedLayerFilter] = useState<'ALL' | CoreLayerId>('ALL');
  const [selectedHorizon, setSelectedHorizon] = useState<RoadmapPhaseHorizonId>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'ALL' | RoadmapMilestoneStatus>('ALL');
  const [activeMilestoneId, setActiveMilestoneId] = useState<string>(SPENTA_ROADMAP_MILESTONES[2].id);
  const [layerStatuses, setLayerStatuses] = useState<Record<CoreLayerId, LayerIntegrationStatus>>(
    () => getInitialLayerStatuses(),
  );

  // Interactive deliverable completion map so investors can simulate & track milestone execution
  const [deliverableCompletion, setDeliverableCompletion] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    SPENTA_ROADMAP_MILESTONES.forEach((ms) => {
      ms.deliverables.forEach((del) => {
        initial[del.id] = del.defaultDone;
      });
    });
    return initial;
  });

  const handleToggleDeliverable = (deliverableId: string) => {
    setDeliverableCompletion((prev) => ({
      ...prev,
      [deliverableId]: !prev[deliverableId],
    }));
  };

  const handleChangeLayerStatus = (layerId: CoreLayerId, status: LayerIntegrationStatus) => {
    setLayerStatuses((prev) => ({
      ...prev,
      [layerId]: status,
    }));
  };

  const handleResetLayerStatuses = () => {
    setLayerStatuses(getInitialLayerStatuses());
  };

  const handleResetDeliverables = () => {
    const reset: Record<string, boolean> = {};
    SPENTA_ROADMAP_MILESTONES.forEach((ms) => {
      ms.deliverables.forEach((del) => {
        reset[del.id] = del.defaultDone;
      });
    });
    setDeliverableCompletion(reset);
    setLayerStatuses(getInitialLayerStatuses());
    setSelectedLayerFilter('ALL');
    setSelectedHorizon('all');
    setSelectedStatusFilter('ALL');
  };

  const layerIsolationModes = useMemo(() => {
    return ORDERED_LAYERS.reduce(
      (acc, layerId) => {
        acc[layerId] = coreLayerConfigs[layerId].isolationMode;
        return acc;
      },
      {} as Record<CoreLayerId, string>,
    );
  }, [coreLayerConfigs]);

  // Compute live L1-L6 integration progress from status toggle + deliverable states + active stack coverage
  const layerIntegrationStats = useMemo(() => {
    return ORDERED_LAYERS.map((layerId) => {
      const spec = FUSION_LAYER_TECH_SPECS[layerId];
      const coreCfg = coreLayerConfigs[layerId];
      const statusConfig = DEFAULT_LAYER_STATUS_CONFIGS.find((c) => c.layerId === layerId);
      const currentStatus = layerStatuses[layerId] ?? statusConfig?.defaultStatus ?? 'Planning';
      const statusDateMarker = statusConfig?.dateMarkers[currentStatus] ?? 'TBD';
      const statusScore = getStatusCompletionScore(currentStatus);

      const matchingApps = SPENTA_APPS.filter((app) => app.layers.includes(layerId));
      const selectedMatchingApps = matchingApps.filter((app) => selectedIds.includes(app.id));

      const layerDeliverables: { id: string; done: boolean }[] = [];
      const layerMilestones = SPENTA_ROADMAP_MILESTONES.filter((ms) =>
        ms.layers.includes(layerId),
      );
      SPENTA_ROADMAP_MILESTONES.forEach((ms) => {
        ms.deliverables.forEach((del) => {
          if (del.layer === layerId) {
            layerDeliverables.push({
              id: del.id,
              done: Boolean(deliverableCompletion[del.id]),
            });
          }
        });
      });

      const completedDeliverables = layerDeliverables.filter((d) => d.done).length;
      const totalDeliverables = Math.max(1, layerDeliverables.length);
      const deliverablePct = Math.round((completedDeliverables / totalDeliverables) * 100);

      // Blend explicit layer status toggle (45%), milestone deliverables (40%), and active StackProvider coverage (15%)
      const stackCoverageRatio =
        matchingApps.length > 0 ? selectedMatchingApps.length / matchingApps.length : 1;
      const integrationPct = Math.min(
        100,
        Math.round(statusScore * 0.45 + deliverablePct * 0.4 + stackCoverageRatio * 15),
      );

      const isActiveInStack = stackMetrics.activeLayers.has(layerId);

      return {
        layerId,
        title: spec.title,
        subtitle: spec.subtitle,
        protocol: spec.specs.protocol,
        latency: spec.specs.latency,
        uptimeSla: spec.specs.uptimeSla,
        isolationMode: coreCfg.isolationMode,
        policyMode: coreCfg.policyMode,
        teeEnabled: coreCfg.teeEnabled,
        status: currentStatus,
        statusDateMarker,
        completedDeliverables,
        totalDeliverables,
        deliverablePct,
        integrationPct,
        milestoneCount: layerMilestones.length,
        totalAppsForLayer: matchingApps.length,
        selectedAppsForLayer: selectedMatchingApps.length,
        isActiveInStack,
      };
    });
  }, [coreLayerConfigs, deliverableCompletion, layerStatuses, selectedIds, stackMetrics.activeLayers]);

  const overallIntegrationPct = useMemo(() => {
    if (layerIntegrationStats.length === 0) return 0;
    const sum = layerIntegrationStats.reduce((acc, item) => acc + item.integrationPct, 0);
    return Math.round(sum / layerIntegrationStats.length);
  }, [layerIntegrationStats]);

  const milestonesWithLiveProgress = useMemo(() => {
    return SPENTA_ROADMAP_MILESTONES.map((ms) => {
      const total = Math.max(1, ms.deliverables.length);
      const done = ms.deliverables.filter((d) => deliverableCompletion[d.id]).length;
      const liveProgressPct = Math.round((done / total) * 100);
      const effectiveStatus: RoadmapMilestoneStatus =
         done === total ? 'Completed' : done > 0 ? 'In Progress' : ms.status;
      return {
        ...ms,
        doneCount: done,
        totalCount: total,
        liveProgressPct,
        effectiveStatus,
      };
    });
  }, [deliverableCompletion]);

  const filteredMilestones = useMemo(() => {
    return milestonesWithLiveProgress.filter((ms) => {
      if (selectedLayerFilter !== 'ALL' && !ms.layers.includes(selectedLayerFilter)) {
        return false;
      }
      if (selectedHorizon !== 'all' && ms.quarter !== selectedHorizon) {
        return false;
      }
      if (selectedStatusFilter !== 'ALL' && ms.effectiveStatus !== selectedStatusFilter) {
        return false;
      }
      return true;
    });
  }, [milestonesWithLiveProgress, selectedLayerFilter, selectedHorizon, selectedStatusFilter]);

  const activeMilestone = useMemo(() => {
    return (
      filteredMilestones.find((m) => m.id === activeMilestoneId) ??
      filteredMilestones[0] ??
      milestonesWithLiveProgress[0]
    );
  }, [filteredMilestones, activeMilestoneId, milestonesWithLiveProgress]);

  const content = (
    <div
      data-testid="interactive-roadmap-module"
      className="space-y-6"
    >
      {/* Top Executive Header & Overall L1-L6 Integration Summary */}
      <section className="rounded-2xl border border-[#E4DFD6] dark:border-[#232B4A] bg-white dark:bg-[#141A32] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-mono text-[#1C6E46] dark:text-[#6FCB9F] font-semibold">
              Spenta Sovereign OS · L1–L6 Vertical Integration &amp; $500K Seed Execution Roadmap
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16213A] dark:text-[#E7EBF5] tracking-tight text-balance">
              Interactive L1–L6 Integration Roadmap &amp; Milestone Verification Matrix
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6576] dark:text-[#8E96B0] leading-relaxed">
              Track technical execution across all six Sovereign OS architecture layers—from L1 hardware TPM attestation and L2 confidential GPU enclaves to L3 PrimeOCR data mesh, L4 WebXR/UE5 digital twins, L5 0.88 HITL governance, and L6 multilingual Voice ERP.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Roadmap currency selector"
              className="inline-flex rounded-lg bg-[#F2EFE9] dark:bg-[#0F1529] p-1 border border-[#E4DFD6] dark:border-[#232B4A]"
            >
              {(['USD', 'BDT'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  aria-pressed={currency === cur}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    currency === cur
                      ? 'bg-[#1F3863] text-white dark:bg-[#8FA6E8] dark:text-[#0B1020]'
                      : 'text-[#5F6576] dark:text-[#8E96B0]'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetDeliverables}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4DFD6] dark:border-[#232B4A] bg-[#FAF8F4] dark:bg-[#0F1529] hover:border-[#1F3863] dark:hover:border-[#8FA6E8] text-xs font-semibold text-[#16213A] dark:text-[#E7EBF5] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>Reset Baseline</span>
            </button>

            {!embedded && (
              <button
                type="button"
                onClick={() => setDataRoomOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <FolderLock className="w-3.5 h-3.5" strokeWidth={1.65} />
                <span>Open Data Room</span>
              </button>
            )}
          </div>
        </div>

        {/* 4-Column Roadmap Telemetry Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#0F1529] border border-[#E4DFD6] dark:border-[#232B4A]">
            <div className="text-xs text-[#5F6576] dark:text-[#8E96B0]">
              Overall L1–L6 Integration
            </div>
            <div
              data-testid="roadmap-overall-progress"
              className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#1C6E46] dark:text-[#6FCB9F] mt-1"
            >
              {overallIntegrationPct}%
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[#5F6576] dark:text-[#8E96B0] mt-0.5">
              {stackMetrics.activeLayers.size}/6 layers active in composed stack
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#0F1529] border border-[#E4DFD6] dark:border-[#232B4A]">
            <div className="text-xs text-[#5F6576] dark:text-[#8E96B0]">
              Verified Milestones
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#16213A] dark:text-[#E7EBF5] mt-1">
              {milestonesWithLiveProgress.filter((m) => m.effectiveStatus === 'Completed').length} /{' '}
              {milestonesWithLiveProgress.length}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[#5F6576] dark:text-[#8E96B0] mt-0.5">
              {
                Object.values(deliverableCompletion).filter(Boolean).length
              }{' '}
              of {Object.keys(deliverableCompletion).length} deliverables complete
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#0F1529] border border-[#E4DFD6] dark:border-[#232B4A]">
            <div className="text-xs text-[#5F6576] dark:text-[#8E96B0]">
              Seed SAFE Milestone Budget
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#16213A] dark:text-[#E7EBF5] mt-1">
              {formatSsotCurrency(UNIFIED_SAFE_TERMS.raiseUsd, currency, fxRate, { compact: true })}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[#5F6576] dark:text-[#8E96B0] mt-0.5">
              18-Mo Runway · $60K Target MRR
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#0F1529] border border-[#E4DFD6] dark:border-[#232B4A]">
            <div className="text-xs text-[#5F6576] dark:text-[#8E96B0]">
              Composed Stack Alignment
            </div>
            <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#1F3863] dark:text-[#8FA6E8] mt-1">
              {selectedIds.length} / 13 Apps
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[#5F6576] dark:text-[#8E96B0] mt-0.5">
              Hardware {SERVER_TIERS[stackMetrics.tier].code} · {stackMetrics.blendedGmPct.toFixed(1)}% GM
            </div>
          </div>
        </div>

        {/* L1–L6 Layer Integration Progress Grid */}
        <div className="space-y-2.5 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#16213A] dark:text-[#E7EBF5]">
              L1–L6 Sovereign Kernel Integration Tracker (Click a layer to filter milestones)
            </span>
            {selectedLayerFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedLayerFilter('ALL')}
                className="text-xs font-mono font-semibold text-[#1C6E46] dark:text-[#6FCB9F] hover:underline cursor-pointer"
              >
                Show All 6 Layers ({SPENTA_ROADMAP_MILESTONES.length} milestones)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            {layerIntegrationStats.map((layer) => {
              const isSelected = selectedLayerFilter === layer.layerId;
              return (
                <button
                  key={layer.layerId}
                  type="button"
                  data-testid={`roadmap-layer-card-${layer.layerId}`}
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedLayerFilter((prev) =>
                      prev === layer.layerId ? 'ALL' : layer.layerId,
                    )
                  }
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[#1F3863] text-white border-[#1F3863] dark:bg-[#1E294D] dark:text-[#E7EBF5] dark:border-[#8FA6E8]'
                      : 'bg-[#FAF8F4] dark:bg-[#0F1529] border-[#E4DFD6] dark:border-[#232B4A] hover:border-[#1F3863] dark:hover:border-[#8FA6E8]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1 text-xs font-mono tabular-nums">
                      <span
                        className={`font-bold ${
                          isSelected
                            ? 'text-[#A7E6C6] dark:text-[#6FCB9F]'
                            : 'text-[#1F3863] dark:text-[#8FA6E8]'
                        }`}
                      >
                        {layer.layerId}
                      </span>
                      <span
                        className={`font-bold ${
                          isSelected
                            ? 'text-white'
                            : 'text-[#1C6E46] dark:text-[#6FCB9F]'
                        }`}
                      >
                        {layer.integrationPct}%
                      </span>
                    </div>
                    <div
                      className={`text-xs font-semibold line-clamp-1 ${
                        isSelected ? 'text-white' : 'text-[#16213A] dark:text-[#E7EBF5]'
                      }`}
                    >
                      {layer.title.replace(/^Layer \d+ — /, '')}
                    </div>
                    <div
                      className={`text-[10px] font-mono truncate ${
                        isSelected
                          ? 'text-white/80 dark:text-[#C8D0E4]'
                          : 'text-[#5F6576] dark:text-[#8E96B0]'
                      }`}
                    >
                      {layer.status} · {layer.statusDateMarker}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-transform duration-150 origin-left ${
                          isSelected
                            ? 'bg-[#A7E6C6] dark:bg-[#6FCB9F]'
                            : 'bg-[#1C6E46] dark:bg-[#6FCB9F]'
                        }`}
                        style={{
                          transform: `scaleX(${Math.max(0.05, layer.integrationPct / 100)})`,
                        }}
                      />
                    </div>
                    <div
                      className={`flex items-center justify-between text-[10px] font-mono tabular-nums ${
                        isSelected
                          ? 'text-white/80 dark:text-[#C8D0E4]'
                          : 'text-[#5F6576] dark:text-[#8E96B0]'
                      }`}
                    >
                      <span>
                        {layer.completedDeliverables}/{layer.totalDeliverables} gates
                      </span>
                      <span>
                        {layer.selectedAppsForLayer}/{layer.totalAppsForLayer} apps
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive L1–L6 Integration Status Controller with Date Markers */}
      <LayerIntegrationStatusMatrix
        layerStatuses={layerStatuses}
        onChangeLayerStatus={handleChangeLayerStatus}
        onResetStatuses={handleResetLayerStatuses}
        selectedLayerFilter={selectedLayerFilter}
        onSelectLayerFilter={setSelectedLayerFilter}
        onInspectLayerInCore={(layerId) =>
          navigateToItem('Spenta Core', { type: 'layer', id: layerId })
        }
        layerIsolationModes={layerIsolationModes}
      />

      {/* Filter Bar: Horizon Quarter + Execution Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Horizons (6)' },
              { id: 'Q1–Q2', label: 'Q1–Q2 · Foundation' },
              { id: 'Q3–Q4', label: 'Q3–Q4 · SDKs & APAC' },
              { id: 'FY2028', label: 'FY2028 · Wearable XR' },
              { id: 'FY2029–FY2031', label: 'FY2029–31 · Sovereign Mesh' },
            ] as const
          ).map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setSelectedHorizon(h.id)}
              aria-pressed={selectedHorizon === h.id}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedHorizon === h.id
                  ? 'bg-[#1F3863] text-white dark:bg-[#8FA6E8] dark:text-[#0B1020]'
                  : 'bg-white dark:bg-[#141A32] text-[#4A5568] dark:text-[#C8D0E4] border border-[#E4DFD6] dark:border-[#232B4A] hover:border-[#1F3863]'
              }`}
            >
              {h.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Completed', 'In Progress', 'Scheduled'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatusFilter(status)}
              aria-pressed={selectedStatusFilter === status}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedStatusFilter === status
                  ? 'bg-[#1C6E46] text-white dark:bg-[#6FCB9F] dark:text-[#0B1020]'
                  : 'bg-white dark:bg-[#141A32] text-[#5F6576] dark:text-[#8E96B0] border border-[#E4DFD6] dark:border-[#232B4A]'
              }`}
            >
              {status === 'ALL' ? 'All Statuses' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split View: Milestone Timeline Rail (Left 7 cols) + Active Milestone Deep-Dive & L1-L6 Gate Inspector (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Milestone Cards */}
        <div className="lg:col-span-7 space-y-3">
          {filteredMilestones.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[#E4DFD6] dark:border-[#232B4A] bg-white dark:bg-[#141A32] text-center space-y-3">
              <div className="text-sm font-bold text-[#16213A] dark:text-[#E7EBF5]">
                No milestones match the active L1–L6 layer and status filter
              </div>
              <p className="text-xs text-[#5F6576] dark:text-[#8E96B0]">
                Reset the active layer or horizon filter to inspect all 6 Spenta Sovereign OS execution milestones.
              </p>
              <button
                type="button"
                onClick={handleResetDeliverables}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3863] text-white dark:bg-[#8FA6E8] dark:text-[#0B1020] text-xs font-semibold cursor-pointer"
              >
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            filteredMilestones.map((ms) => {
              const isSelected = activeMilestone?.id === ms.id;
              return (
                <article
                  key={ms.id}
                  data-testid={`roadmap-milestone-${ms.code}`}
                  onClick={() => setActiveMilestoneId(ms.id)}
                  className={`p-5 rounded-2xl border transition-colors cursor-pointer space-y-3.5 ${
                    isSelected
                      ? 'bg-white dark:bg-[#141A32] border-[#1F3863] dark:border-[#8FA6E8] ring-1 ring-[#1F3863]/20 dark:ring-[#8FA6E8]/25'
                      : 'bg-white dark:bg-[#141A32] border-[#E4DFD6] dark:border-[#232B4A] hover:border-[#1F3863]/50 dark:hover:border-[#8FA6E8]/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <div className="flex flex-wrap items-center gap-1.5 text-[#5F6576] dark:text-[#8E96B0]">
                      <span className="font-bold text-[#1F3863] dark:text-[#8FA6E8]">
                        {ms.code} · {ms.quarter}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ms.horizonLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#16213A] dark:text-[#E7EBF5]">
                        Layers {ms.layers.join(', ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={
                          ms.effectiveStatus === 'Completed'
                            ? 'text-[#1C6E46] dark:text-[#6FCB9F] font-semibold'
                            : ms.effectiveStatus === 'In Progress'
                              ? 'text-[#B45309] dark:text-[#FCD34D] font-semibold'
                              : 'text-[#5F6576] dark:text-[#8E96B0]'
                        }
                      >
                        {ms.effectiveStatus}
                      </span>
                      <span aria-hidden="true" className="text-[#CFC8BC] dark:text-[#333F69]">
                        ·
                      </span>
                      <span className="font-bold text-[#16213A] dark:text-[#E7EBF5]">
                        {ms.liveProgressPct}%
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#16213A] dark:text-[#E7EBF5]">
                      {ms.title}
                    </h3>
                    <div className="text-xs font-mono text-[#1C6E46] dark:text-[#6FCB9F]">
                      Target KPI: {ms.targetKpi}
                    </div>
                  </div>

                  {/* Interactive Deliverable Checkboxes */}
                  <div className="space-y-1.5 pt-1">
                    {ms.deliverables.map((del) => {
                      const isDone = Boolean(deliverableCompletion[del.id]);
                      return (
                        <button
                          key={del.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleDeliverable(del.id);
                          }}
                          className="w-full text-left flex items-start gap-2.5 py-1 px-2 rounded-lg hover:bg-[#FAF8F4] dark:hover:bg-[#0F1529] transition-colors cursor-pointer"
                        >
                          {isDone ? (
                            <CheckSquare
                              className="w-4 h-4 text-[#1C6E46] dark:text-[#6FCB9F] shrink-0 mt-0.5"
                              strokeWidth={1.75}
                            />
                          ) : (
                            <Square
                              className="w-4 h-4 text-[#7D8599] dark:text-[#6B7394] shrink-0 mt-0.5"
                              strokeWidth={1.75}
                            />
                          )}
                          <span
                            className={`text-xs leading-relaxed flex-1 ${
                              isDone
                                ? 'text-[#16213A] dark:text-[#E7EBF5]'
                                : 'text-[#5F6576] dark:text-[#8E96B0]'
                            }`}
                          >
                            <strong className="font-mono text-[11px] text-[#1F3863] dark:text-[#8FA6E8] mr-1.5">
                              [{del.layer}]
                            </strong>
                            {del.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-[#E4DFD6] dark:border-[#232B4A] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono tabular-nums text-[#5F6576] dark:text-[#8E96B0]">
                      SAFE Allocation:{' '}
                      <strong className="text-[#16213A] dark:text-[#E7EBF5]">
                        {formatSsotCurrency(ms.allocatedBudgetUsd, currency, fxRate, {
                          compact: true,
                        })}
                      </strong>{' '}
                      · Min Hardware: T{ms.minServerTier}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadCaseStudyStack(ms.stackAppIds, `${ms.code} ${ms.quarter}`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1F3863] hover:bg-[#162848] dark:bg-[#8FA6E8] dark:hover:bg-[#A6B9F0] text-white dark:text-[#0B1020] text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        <Layers className="w-3.5 h-3.5" strokeWidth={1.65} />
                        <span>Load Milestone Stack</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Right: Active Milestone Deep-Dive & L1–L6 Integration Dependency Panel */}
        {activeMilestone && (
          <div className="lg:col-span-5 p-5 rounded-2xl border border-[#E4DFD6] dark:border-[#232B4A] bg-white dark:bg-[#141A32] flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="space-y-1.5 pb-3.5 border-b border-[#E4DFD6] dark:border-[#232B4A]">
                <div className="text-xs font-mono tabular-nums text-[#1C6E46] dark:text-[#6FCB9F] font-semibold">
                  {activeMilestone.code} · {activeMilestone.quarter} · {activeMilestone.doneCount}/
                  {activeMilestone.totalCount} Deliverables Verified ({activeMilestone.liveProgressPct}%)
                </div>
                <h3 className="text-lg font-bold text-[#16213A] dark:text-[#E7EBF5]">
                  {activeMilestone.title}
                </h3>
                <p className="text-xs text-[#5F6576] dark:text-[#8E96B0] leading-relaxed">
                  {activeMilestone.safeAllocationTranche}
                </p>
              </div>

              {/* Verification Gate & Hardware Tier */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-[#0F1529] border border-[#E4DFD6] dark:border-[#232B4A] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#16213A] dark:text-[#E7EBF5]">
                    <ShieldCheck className="w-4 h-4 text-[#1C6E46] dark:text-[#6FCB9F]" />
                    <span>Architecture Verification Gate</span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#1F3863] dark:text-[#8FA6E8] font-semibold">
                    {SERVER_TIERS[activeMilestone.minServerTier].code}
                  </span>
                </div>
                <p className="text-xs text-[#5F6576] dark:text-[#8E96B0] leading-relaxed">
                  {activeMilestone.verificationGate}
                </p>
              </div>

              {/* Layer-by-Layer Integration Status for Active Milestone */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#16213A] dark:text-[#E7EBF5]">
                  L1–L6 Kernel Layers Coupled to {activeMilestone.code}
                </div>
                <div className="space-y-2">
                  {activeMilestone.layers.map((layerId) => {
                    const spec = FUSION_LAYER_TECH_SPECS[layerId];
                    const cfg = coreLayerConfigs[layerId];
                    return (
                      <div
                        key={layerId}
                        className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-[#0F1529] border border-[#E4DFD6] dark:border-[#232B4A] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#16213A] dark:text-[#E7EBF5] truncate">
                            <span className="font-mono text-[#1F3863] dark:text-[#8FA6E8] mr-1.5">
                              {layerId}
                            </span>
                            {spec.title.replace(/^Layer \d+ — /, '')}
                          </div>
                          <div className="text-[11px] font-mono text-[#5F6576] dark:text-[#8E96B0] truncate mt-0.5">
                            {cfg.isolationMode} · {cfg.policyMode} · {spec.specs.latency}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            navigateToItem('Spenta Core', { type: 'layer', id: layerId })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E4DFD6] dark:border-[#232B4A] bg-white dark:bg-[#141A32] hover:border-[#1F3863] text-[11px] font-mono font-semibold text-[#1F3863] dark:text-[#8FA6E8] shrink-0 cursor-pointer whitespace-nowrap"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>Inspect {layerId}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Linked Sovereign OS Modules */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#16213A] dark:text-[#E7EBF5]">
                  Integrated Sovereign OS Modules ({activeMilestone.stackAppIds.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeMilestone.stackAppIds.map((appId) => {
                    const app = SPENTA_APPS.find((a) => a.id === appId);
                    if (!app) return null;
                    const inStack = selectedIds.includes(app.id);
                    return (
                      <div
                        key={app.id}
                        className="p-2.5 rounded-lg bg-[#FAF8F4] dark:bg-[#0F1529] border border-[#E4DFD6] dark:border-[#232B4A] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-[#16213A] dark:text-[#E7EBF5] truncate">
                            {app.shortName}
                          </div>
                          <div className="text-[10px] font-mono text-[#5F6576] dark:text-[#8E96B0] tabular-nums">
                            {app.gmPct.toFixed(1)}% GM · {app.layers.join('/')}
                          </div>
                        </div>
                        <span
                          className={`font-mono text-[10px] shrink-0 ${
                            inStack
                              ? 'text-[#1C6E46] dark:text-[#6FCB9F] font-semibold'
                              : 'text-[#5F6576] dark:text-[#8E96B0]'
                          }`}
                        >
                          {inStack ? (
                            <span className="inline-flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> In Stack
                            </span>
                          ) : (
                            'Ready'
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4DFD6] dark:border-[#232B4A] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigateToItem('Financials')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C6E46] dark:text-[#6FCB9F] hover:underline cursor-pointer whitespace-nowrap"
              >
                <span>Model 5-Year P&amp;L Impact</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  openContactModal(
                    `Roadmap Milestone Diligence — ${activeMilestone.code}: ${activeMilestone.title}`,
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1F3863] hover:bg-[#162848] dark:bg-[#8FA6E8] dark:hover:bg-[#A6B9F0] text-white dark:text-[#0B1020] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <span>Request Milestone Brief</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (embedded) {
    return (
      <SpentaThemeView viewId="Roadmap" className="w-full">
        {content}
      </SpentaThemeView>
    );
  }

  return <SpentaThemeView viewId="Roadmap">{content}</SpentaThemeView>;
}

export default RoadmapModule;
