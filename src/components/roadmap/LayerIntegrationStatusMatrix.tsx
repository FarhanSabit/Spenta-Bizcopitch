import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, Compass, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CoreLayerId } from '../../store/StackContext';
import { FUSION_LAYER_TECH_SPECS } from '../../data/unifiedSsotData';

export type LayerIntegrationStatus = 'Planning' | 'In-Progress' | 'Completed';

export interface LayerStatusDateMarkers {
  Planning: string;
  'In-Progress': string;
  Completed: string;
}

export interface LayerStatusConfig {
  layerId: CoreLayerId;
  defaultStatus: LayerIntegrationStatus;
  dateMarkers: LayerStatusDateMarkers;
  milestoneSummary: string;
}

export const LAYER_INTEGRATION_STATUS_LEVELS: readonly LayerIntegrationStatus[] = [
  'Planning',
  'In-Progress',
  'Completed',
] as const;

export const DEFAULT_LAYER_STATUS_CONFIGS: readonly LayerStatusConfig[] = [
  {
    layerId: 'L1',
    defaultStatus: 'Completed',
    dateMarkers: {
      Planning: 'Q1 2026',
      'In-Progress': 'Q3 2026',
      Completed: 'Q1 2027',
    },
    milestoneSummary: 'TPM 2.0 attestation, zero-copy USB4/PCIe sensor ring buffer & MQTT broker',
  },
  {
    layerId: 'L2',
    defaultStatus: 'Completed',
    dateMarkers: {
      Planning: 'Q2 2026',
      'In-Progress': 'Q4 2026',
      Completed: 'Q2 2027',
    },
    milestoneSummary: 'AMD SEV-SNP confidential GPU nodes (Tier 1–3) & TensorRT-LLM inference',
  },
  {
    layerId: 'L3',
    defaultStatus: 'In-Progress',
    dateMarkers: {
      Planning: 'Q3 2026',
      'In-Progress': 'Q1 2027',
      Completed: 'Q3 2027',
    },
    milestoneSummary: 'PrimeOCR v2 pgvector mesh, multi-tenant REST/Python SDK & Helm packaging',
  },
  {
    layerId: 'L4',
    defaultStatus: 'In-Progress',
    dateMarkers: {
      Planning: 'Q4 2026',
      'In-Progress': 'Q2 2027',
      Completed: 'Q4 2027',
    },
    milestoneSummary: 'UE5 cleanroom VR certification, OpenXR 90fps physics & SCADA digital twins',
  },
  {
    layerId: 'L5',
    defaultStatus: 'In-Progress',
    dateMarkers: {
      Planning: 'Q1 2027',
      'In-Progress': 'Q3 2027',
      Completed: 'Q1 2028',
    },
    milestoneSummary: 'OPA >=0.88 HITL escalation ledger & 8-agent enterprise orchestration',
  },
  {
    layerId: 'L6',
    defaultStatus: 'Planning',
    dateMarkers: {
      Planning: 'Q2 2027',
      'In-Progress': 'Q4 2027',
      Completed: 'Q2 2028',
    },
    milestoneSummary: 'Bengali/English WhatsApp Voice ERP, spatial HUD & federated Sovereign UI',
  },
] as const;

export function getInitialLayerStatuses(): Record<CoreLayerId, LayerIntegrationStatus> {
  return DEFAULT_LAYER_STATUS_CONFIGS.reduce(
    (acc, item) => {
      acc[item.layerId] = item.defaultStatus;
      return acc;
    },
    {} as Record<CoreLayerId, LayerIntegrationStatus>,
  );
}

export function getStatusCompletionScore(status: LayerIntegrationStatus): number {
  if (status === 'Completed') return 100;
  if (status === 'In-Progress') return 60;
  return 20;
}

interface LayerIntegrationStatusMatrixProps {
  layerStatuses: Record<CoreLayerId, LayerIntegrationStatus>;
  onChangeLayerStatus: (layerId: CoreLayerId, status: LayerIntegrationStatus) => void;
  onResetStatuses: () => void;
  selectedLayerFilter: 'ALL' | CoreLayerId;
  onSelectLayerFilter: (layerId: 'ALL' | CoreLayerId) => void;
  onInspectLayerInCore: (layerId: CoreLayerId) => void;
  layerIsolationModes: Record<CoreLayerId, string>;
}

const STATUS_INDEX: Record<LayerIntegrationStatus, number> = {
  Planning: 0,
  'In-Progress': 1,
  Completed: 2,
};

export function LayerIntegrationStatusMatrix({
  layerStatuses,
  onChangeLayerStatus,
  onResetStatuses,
  selectedLayerFilter,
  onSelectLayerFilter,
  onInspectLayerInCore,
  layerIsolationModes,
}: LayerIntegrationStatusMatrixProps) {
  const prefersReducedMotion = useReducedMotion();
  const [statusViewFilter, setStatusViewFilter] = useState<'ALL' | LayerIntegrationStatus>('ALL');

  const statusCounts = useMemo(() => {
    const counts: Record<LayerIntegrationStatus, number> = {
      Planning: 0,
      'In-Progress': 0,
      Completed: 0,
    };
    DEFAULT_LAYER_STATUS_CONFIGS.forEach((cfg) => {
      const current = layerStatuses[cfg.layerId] ?? cfg.defaultStatus;
      counts[current] += 1;
    });
    return counts;
  }, [layerStatuses]);

  const visibleConfigs = useMemo(() => {
    if (statusViewFilter === 'ALL') return DEFAULT_LAYER_STATUS_CONFIGS;
    return DEFAULT_LAYER_STATUS_CONFIGS.filter(
      (cfg) => (layerStatuses[cfg.layerId] ?? cfg.defaultStatus) === statusViewFilter,
    );
  }, [layerStatuses, statusViewFilter]);

  const hasCustomOverride = useMemo(() => {
    return DEFAULT_LAYER_STATUS_CONFIGS.some(
      (cfg) => layerStatuses[cfg.layerId] !== cfg.defaultStatus,
    );
  }, [layerStatuses]);

  return (
    <section
      data-testid="layer-integration-status-matrix"
      className="rounded-2xl border border-[#E4DFD6] dark:border-[#232B4A] bg-white dark:bg-[#141A32] p-5 sm:p-6 space-y-5"
    >
      {/* Header & Status Filter Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-[#E4DFD6] dark:border-[#232B4A]">
        <div className="space-y-1">
          <div className="text-xs font-mono text-[#1C6E46] dark:text-[#6FCB9F] font-semibold">
            L1–L6 Integration Readiness &amp; Milestone Date Markers
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#16213A] dark:text-[#E7EBF5]">
            Layer-by-Layer Integration Status Controller
          </h3>
          <p className="text-xs text-[#5F6576] dark:text-[#8E96B0]">
            Toggle any L1–L6 kernel layer between Planning, In-Progress, and Completed to simulate execution scenarios and inspect associated quarterly date markers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Filter layers by integration status"
            className="inline-flex flex-wrap rounded-lg bg-[#F2EFE9] dark:bg-[#0F1529] p-1 border border-[#E4DFD6] dark:border-[#232B4A]"
          >
            {(
              [
                { id: 'ALL', label: `All (${DEFAULT_LAYER_STATUS_CONFIGS.length})` },
                { id: 'Planning', label: `Planning (${statusCounts.Planning})` },
                { id: 'In-Progress', label: `In-Progress (${statusCounts['In-Progress']})` },
                { id: 'Completed', label: `Completed (${statusCounts.Completed})` },
              ] as const
            ).map((opt) => {
              const active = statusViewFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`status-filter-${opt.id.toLowerCase()}`}
                  aria-pressed={active}
                  onClick={() => setStatusViewFilter(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1F3863] text-white dark:bg-[#8FA6E8] dark:text-[#0B1020]'
                      : 'text-[#5F6576] dark:text-[#8E96B0] hover:text-[#16213A] dark:hover:text-[#E7EBF5]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {hasCustomOverride && (
            <button
              type="button"
              onClick={onResetStatuses}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E4DFD6] dark:border-[#232B4A] bg-[#FAF8F4] dark:bg-[#0F1529] hover:border-[#1F3863] text-xs font-semibold text-[#16213A] dark:text-[#E7EBF5] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>Reset Statuses</span>
            </button>
          )}
        </div>
      </div>

      {/* L1-L6 Status Cards with Interactive Toggle & Associated Date Markers */}
      {visibleConfigs.length === 0 ? (
        <div className="p-6 rounded-xl border border-[#E4DFD6] dark:border-[#232B4A] bg-[#FAF8F4] dark:bg-[#0F1529] text-center space-y-2">
          <div className="text-sm font-semibold text-[#16213A] dark:text-[#E7EBF5]">
            No L1–L6 layers are currently set to {statusViewFilter}
          </div>
          <button
            type="button"
            onClick={() => setStatusViewFilter('ALL')}
            className="text-xs font-mono font-semibold text-[#1C6E46] dark:text-[#6FCB9F] hover:underline cursor-pointer"
          >
            Show all 6 architectural layers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {visibleConfigs.map((cfg) => {
            const spec = FUSION_LAYER_TECH_SPECS[cfg.layerId];
            const currentStatus = layerStatuses[cfg.layerId] ?? cfg.defaultStatus;
            const activeStageIndex = STATUS_INDEX[currentStatus];
            const activeDateMarker = cfg.dateMarkers[currentStatus];
            const isLayerFiltered = selectedLayerFilter === cfg.layerId;

            return (
              <motion.div
                key={cfg.layerId}
                layout={!prefersReducedMotion}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                data-testid={`layer-status-row-${cfg.layerId}`}
                data-status={currentStatus}
                className={`p-4 rounded-xl border transition-colors space-y-3.5 ${
                  isLayerFiltered
                    ? 'bg-[#FAF8F4] dark:bg-[#0F1529] border-[#1F3863] dark:border-[#8FA6E8]'
                    : 'bg-[#FAF8F4] dark:bg-[#0F1529] border-[#E4DFD6] dark:border-[#232B4A]'
                }`}
              >
                {/* Row Top: Layer Title + Active Date Marker */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectLayerFilter(isLayerFiltered ? 'ALL' : cfg.layerId)
                        }
                        className="font-bold text-[#1F3863] dark:text-[#8FA6E8] hover:underline cursor-pointer"
                      >
                        {cfg.layerId}
                      </button>
                      <span aria-hidden="true" className="text-[#CFC8BC] dark:text-[#333F69]">
                        ·
                      </span>
                      <span className="text-[#5F6576] dark:text-[#8E96B0]">
                        {layerIsolationModes[cfg.layerId]}
                      </span>
                      <span aria-hidden="true" className="text-[#CFC8BC] dark:text-[#333F69]">
                        ·
                      </span>
                      <span className="text-[#5F6576] dark:text-[#8E96B0]">
                        {spec.specs.latency}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#16213A] dark:text-[#E7EBF5] truncate">
                      {spec.title.replace(/^Layer \d+ — /, '')}
                    </h4>
                    <p className="text-[11px] text-[#5F6576] dark:text-[#8E96B0] leading-snug">
                      {cfg.milestoneSummary}
                    </p>
                  </div>

                  {/* Active Date Marker Readout */}
                  <div
                    data-testid={`layer-date-marker-${cfg.layerId}`}
                    className="shrink-0 sm:text-right font-mono tabular-nums"
                  >
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16213A] dark:text-[#E7EBF5]">
                      <Calendar className="w-3 h-3 text-[#1C6E46] dark:text-[#6FCB9F]" strokeWidth={1.75} />
                      <span>{activeDateMarker}</span>
                    </div>
                    <div
                      className={`text-[10px] font-semibold ${
                        currentStatus === 'Completed'
                          ? 'text-[#1C6E46] dark:text-[#6FCB9F]'
                          : currentStatus === 'In-Progress'
                            ? 'text-[#B45309] dark:text-[#FCD34D]'
                            : 'text-[#5F6576] dark:text-[#8E96B0]'
                      }`}
                    >
                      {currentStatus === 'Completed'
                        ? 'Verified Milestone'
                        : currentStatus === 'In-Progress'
                          ? 'Active Target Date'
                          : 'Planned Window'}
                    </div>
                  </div>
                </div>

                {/* 3-State Integration Status Toggle */}
                <div
                  role="radiogroup"
                  aria-label={`${cfg.layerId} integration status`}
                  className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-white dark:bg-[#141A32] border border-[#E4DFD6] dark:border-[#232B4A]"
                >
                  {LAYER_INTEGRATION_STATUS_LEVELS.map((level) => {
                    const isSelected = currentStatus === level;
                    const dateLabel = cfg.dateMarkers[level];
                    const Icon =
                      level === 'Completed'
                        ? CheckCircle2
                        : level === 'In-Progress'
                          ? Clock
                          : Compass;

                    return (
                      <button
                        key={level}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        data-testid={`layer-toggle-${cfg.layerId}-${level.toLowerCase()}`}
                        onClick={() => onChangeLayerStatus(cfg.layerId, level)}
                        className={`relative px-2 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
                          isSelected
                            ? level === 'Completed'
                              ? 'bg-[#1C6E46] text-white dark:bg-[#6FCB9F] dark:text-[#0B1020]'
                              : level === 'In-Progress'
                                ? 'bg-[#1F3863] text-white dark:bg-[#8FA6E8] dark:text-[#0B1020]'
                                : 'bg-[#5F6576] text-white dark:bg-[#334155] dark:text-[#E7EBF5]'
                            : 'text-[#5F6576] dark:text-[#8E96B0] hover:bg-[#FAF8F4] dark:hover:bg-[#0F1529] hover:text-[#16213A] dark:hover:text-[#E7EBF5]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1 truncate">
                            <Icon className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                            <span className="truncate">{level}</span>
                          </span>
                        </div>
                        <div
                          className={`text-[10px] font-mono tabular-nums mt-0.5 ${
                            isSelected
                              ? 'opacity-90'
                              : 'text-[#7D8599] dark:text-[#6B7394]'
                          }`}
                        >
                          {dateLabel}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Progress Bar & Date Marker Progression Footer */}
                <div className="space-y-1.5">
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full rounded-full bg-[#E4DFD6] dark:bg-[#1D2545] overflow-hidden"
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        scaleX:
                          activeStageIndex === 2 ? 1 : activeStageIndex === 1 ? 0.6 : 0.2,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                      }
                      className={`h-full origin-left ${
                        currentStatus === 'Completed'
                          ? 'bg-[#1C6E46] dark:bg-[#6FCB9F]'
                          : currentStatus === 'In-Progress'
                            ? 'bg-[#1F3863] dark:bg-[#8FA6E8]'
                            : 'bg-[#7D8599] dark:bg-[#64748B]'
                      }`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono tabular-nums text-[#5F6576] dark:text-[#8E96B0]">
                    <span>
                      Timeline: {cfg.dateMarkers.Planning} → {cfg.dateMarkers['In-Progress']} →{' '}
                      <strong className="text-[#16213A] dark:text-[#E7EBF5]">
                        {cfg.dateMarkers.Completed}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => onInspectLayerInCore(cfg.layerId)}
                      className="inline-flex items-center gap-1 font-semibold text-[#1F3863] dark:text-[#8FA6E8] hover:underline cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3 h-3" strokeWidth={1.65} />
                      <span>Configure {cfg.layerId}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
