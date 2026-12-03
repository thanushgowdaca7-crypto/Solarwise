import { Compass } from '@phosphor-icons/react'
import type { RooftopLayoutPreview as RooftopLayoutData } from '../../types/solar'

interface RooftopLayoutPreviewProps {
  layout: RooftopLayoutData
  recommendedPanels?: number
}

export function RooftopLayoutPreview({
  layout,
  recommendedPanels,
}: RooftopLayoutPreviewProps) {
  const padLeft = 42
  const padTop = 34
  const padRight = 24
  const padBottom = 24

  const maxDrawWidth = 520
  const maxDrawHeight = 300
  const scale = Math.min(
    maxDrawWidth / Math.max(1, layout.terrace_length_m),
    maxDrawHeight / Math.max(1, layout.terrace_width_m)
  )

  const roofW = layout.terrace_length_m * scale
  const roofH = layout.terrace_width_m * scale
  const svgW = roofW + padLeft + padRight
  const svgH = roofH + padTop + padBottom

  const setbackPx = layout.walkway_setback_m * scale
  const netW = Math.max(0, roofW - setbackPx * 2)
  const netH = Math.max(0, roofH - setbackPx * 2)

  const obstacleZones = layout.obstacle_zones ?? []
  const shadowZones = layout.shadow_zones ?? []

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#111C16]">
            Rooftop layout preview
          </h3>
          <p className="text-xs text-[#5F7166]">
            Approximate panel arrangement, access walkways, obstacles, and potential shadow areas
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#111C16]/12 bg-[#F6FAF7] px-2.5 py-1 text-xs font-medium text-[#0F3D26]">
          <Compass size={14} weight="regular" />
          Facing {layout.orientation_label}
        </div>
      </div>

      <div className="rounded-xl border border-[#111C16]/10 bg-[#F6FAF7] p-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto max-h-[340px] mx-auto block"
          role="img"
          aria-label={`Rooftop layout ${layout.terrace_length_m}m by ${layout.terrace_width_m}m showing ${layout.panels.length} solar panels`}
        >
          {/* Top length dimension */}
          <line
            x1={padLeft}
            y1={16}
            x2={padLeft + roofW}
            y2={16}
            stroke="#5F7166"
            strokeWidth={1}
          />
          <text
            x={padLeft + roofW / 2}
            y={12}
            textAnchor="middle"
            fill="#111C16"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
          >
            {layout.terrace_length_m.toFixed(1)} m (North edge)
          </text>

          {/* Left width dimension */}
          <line
            x1={22}
            y1={padTop}
            x2={22}
            y2={padTop + roofH}
            stroke="#5F7166"
            strokeWidth={1}
          />
          <text
            x={16}
            y={padTop + roofH / 2}
            textAnchor="middle"
            fill="#111C16"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            transform={`rotate(-90 16 ${padTop + roofH / 2})`}
          >
            {layout.terrace_width_m.toFixed(1)} m
          </text>

          {/* Outer terrace boundary & maintenance walkway space */}
          <rect
            x={padLeft}
            y={padTop}
            width={roofW}
            height={roofH}
            rx={4}
            fill="#E8F5EC"
            stroke="#0F3D26"
            strokeWidth={1.5}
          />

          {/* Net solar zone */}
          {netW > 0 && netH > 0 ? (
            <rect
              x={padLeft + setbackPx}
              y={padTop + setbackPx}
              width={netW}
              height={netH}
              rx={2}
              fill="#FFFFFF"
              stroke="#64746B"
              strokeWidth={1}
              strokeDasharray="4 3"
            />
          ) : null}

          {/* Areas potentially affected by shadows */}
          {shadowZones.map((zone, idx) => {
            const sx = padLeft + zone.x_m * scale
            const sy = padTop + zone.y_m * scale
            const sw = Math.max(4, zone.width_m * scale)
            const sh = Math.max(4, zone.height_m * scale)
            return (
              <rect
                key={`shadow-${idx}`}
                x={sx}
                y={sy}
                width={sw}
                height={sh}
                rx={3}
                fill="#FEF3C7"
                fillOpacity={0.75}
                stroke="#D97706"
                strokeWidth={0.9}
                strokeDasharray="3 2"
              />
            )
          })}

          {/* Reserved maintenance space */}
          {layout.reserved_zones.map((zone, idx) => {
            const zx = padLeft + zone.x_m * scale
            const zy = padTop + zone.y_m * scale
            const zw = zone.width_m * scale
            const zh = zone.height_m * scale
            return (
              <g key={`reserved-${idx}`}>
                <rect
                  x={zx}
                  y={zy}
                  width={zw}
                  height={zh}
                  rx={3}
                  fill="#E4E9E5"
                  stroke="#5F7166"
                  strokeWidth={1}
                  strokeDasharray="3 2"
                />
                {zw > 48 && zh > 20 ? (
                  <text
                    x={zx + zw / 2}
                    y={zy + zh / 2 + 3}
                    textAnchor="middle"
                    fill="#43564B"
                    fontSize="9.5"
                  >
                    Access
                  </text>
                ) : null}
              </g>
            )
          })}

          {/* Obstacle locations */}
          {obstacleZones.map((zone, idx) => {
            const ox = padLeft + zone.x_m * scale
            const oy = padTop + zone.y_m * scale
            const ow = Math.max(8, zone.width_m * scale)
            const oh = Math.max(8, zone.height_m * scale)
            return (
              <g key={`obs-${idx}`}>
                <rect
                  x={ox}
                  y={oy}
                  width={ow}
                  height={oh}
                  rx={3}
                  fill="#43564B"
                  stroke="#111C16"
                  strokeWidth={1}
                />
                {ow > 44 && oh > 18 ? (
                  <text
                    x={ox + ow / 2}
                    y={oy + oh / 2 + 3}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9"
                  >
                    {zone.label}
                  </text>
                ) : null}
              </g>
            )
          })}

          {/* Solar panels */}
          {layout.panels.map((panel, index) => {
            const px = padLeft + panel.x_m * scale
            const py = padTop + panel.y_m * scale
            const pw = Math.max(2, panel.width_m * scale)
            const ph = Math.max(2, panel.height_m * scale)
            const isMatched =
              typeof recommendedPanels === 'number' &&
              recommendedPanels > 0 &&
              index < recommendedPanels

            return (
              <g key={panel.label}>
                <rect
                  x={px}
                  y={py}
                  width={pw}
                  height={ph}
                  rx={2}
                  fill={isMatched ? '#0F3D26' : '#3C7A57'}
                  stroke="#FFFFFF"
                  strokeWidth={0.8}
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* Plain-English homeowner legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#43564B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-[#0F3D26]" />
          Solar panels ({layout.panels.length})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px] bg-[#E8F5EC] border border-[#0F3D26]" />
          Walkway & access space
        </span>
        {obstacleZones.length > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[3px] bg-[#43564B]" />
            Obstacles ({obstacleZones.length})
          </span>
        ) : null}
        {shadowZones.length > 0 ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-[3px] bg-[#FEF3C7] border border-[#D97706]" />
            Potential shadow area
          </span>
        ) : null}
      </div>
    </div>
  )
}
