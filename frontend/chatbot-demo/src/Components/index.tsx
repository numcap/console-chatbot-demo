// ─────────────────────────────────────────────
//  Components.tsx
//  All reusable SVG icons + UI sub-components
// ─────────────────────────────────────────────

export const ShieldIcon = () => (
	<svg width='10' height='10' viewBox='0 0 24 24' fill='none'>
		<path
			d='M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z'
			fill='#22c55e'
		/>
		<path
			d='M9 12l2 2 4-4'
			stroke='white'
			strokeWidth='2.5'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const SendIcon = () => (
	<svg width='15' height='15' viewBox='0 0 24 24' fill='none'>
		<path
			d='M22 2L11 13'
			stroke='currentColor'
			strokeWidth='2'
			strokeLinecap='round'
		/>
		<path
			d='M22 2L15 22L11 13L2 9L22 2Z'
			stroke='currentColor'
			strokeWidth='2'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

export const CloseIcon = () => (
	<svg width='13' height='13' viewBox='0 0 24 24' fill='none'>
		<path
			d='M18 6L6 18M6 6l12 12'
			stroke='currentColor'
			strokeWidth='2.5'
			strokeLinecap='round'
		/>
	</svg>
);

export const MinimizeIcon = () => (
	<svg width='13' height='13' viewBox='0 0 24 24' fill='none'>
		<path
			d='M5 12h14'
			stroke='currentColor'
			strokeWidth='2.5'
			strokeLinecap='round'
		/>
	</svg>
);

interface RobotFaceProps {
	size?: number;
	thinking?: boolean;
	open?: boolean;
}

export const RobotFace = ({
	size = 32,
	thinking = false,
	open = false,
}: RobotFaceProps) => (
	<svg width={size} height={size} viewBox='0 0 38 38' fill='none'>
		<line
			x1='19'
			y1='1'
			x2='19'
			y2='7'
			stroke='#EC111A'
			strokeWidth='2'
			strokeLinecap='round'
		/>
		<circle cx='19' cy='1.5' r='1.5' fill='#EC111A'>
			{thinking && (
				<animate
					attributeName='opacity'
					values='1;0.2;1'
					dur='0.9s'
					repeatCount='indefinite'
				/>
			)}
		</circle>
		<rect
			x='5'
			y='7'
			width='28'
			height='21'
			rx='5'
			fill={open ? "#1c1c1c" : "#111"}
			stroke='#EC111A'
			strokeWidth='1.5'
		/>
		<circle cx='13' cy='16.5' r='3.2' fill={open ? "#2a2a2a" : "#1a1a1a"} />
		<circle cx='25' cy='16.5' r='3.2' fill={open ? "#2a2a2a" : "#1a1a1a"} />
		<circle cx='14' cy='16' r='1.3' fill='#EC111A'>
			{thinking && (
				<animate
					attributeName='cx'
					values='14;13;14'
					dur='0.9s'
					repeatCount='indefinite'
				/>
			)}
		</circle>
		<circle cx='26' cy='16' r='1.3' fill='#EC111A'>
			{thinking && (
				<animate
					attributeName='cx'
					values='26;25;26'
					dur='0.9s'
					repeatCount='indefinite'
				/>
			)}
		</circle>
		{open ? (
			<path
				d='M13 23 Q19 26.5 25 23'
				stroke='#EC111A'
				strokeWidth='1.5'
				strokeLinecap='round'
				fill='none'
			/>
		) : (
			<path
				d='M13 23 Q19 21.5 25 23'
				stroke='#EC111A'
				strokeWidth='1.5'
				strokeLinecap='round'
				fill='none'
			/>
		)}
		<rect
			x='14'
			y='28'
			width='10'
			height='4'
			rx='2'
			fill={open ? "#1c1c1c" : "#111"}
			stroke='#EC111A'
			strokeWidth='1.5'
		/>
		<circle
			cx='5'
			cy='17.5'
			r='2'
			fill='#0a0a0a'
			stroke='#EC111A'
			strokeWidth='1.5'
		/>
		<circle
			cx='33'
			cy='17.5'
			r='2'
			fill='#0a0a0a'
			stroke='#EC111A'
			strokeWidth='1.5'
		/>
	</svg>
);

export const TypingDots = () => (
	<div className='flex items-center gap-1 py-0.5'>
		{[0, 1, 2].map((i) => (
			<span
				key={i}
				className='w-1.5 h-1.5 rounded-full bg-red-600 inline-block'
				style={{
					animation: `scotia-bounce 1.3s ease-in-out ${i * 0.15}s infinite`,
				}}
			/>
		))}
	</div>
);
