/* eslint-disable react-refresh/only-export-components -- drawings, not stateful components */
import { Arrow, Box, Label, Person, Phone, Server, fill, solid } from "./shapes";

const strong = { fill: "currentColor", fillOpacity: 0.4 };

// One server becomes many
function ScaleUp() {
	return (
		<>
			<Server x={50} y={61} />
			<Arrow x={118} y={75} />
			{[180, 242].map((x) =>
				[22, 61, 100].map((y) => <Server key={`${x}-${y}`} x={x} y={y} />)
			)}
		</>
	);
}

// 1M users making 10 requests a day is about 115 requests a second
function Estimation() {
	return (
		<>
			<Box x={30} y={57} width={84} label="1M users" />
			<Label x={128} y={79}>×</Label>
			<Box x={142} y={57} width={84} label="10 / day" />
			<Label x={240} y={79}>≈</Label>
			<Box x={254} y={57} width={76} label="115 / s" {...strong} />
		</>
	);
}

function FourSteps() {
	return (
		<>
			<path d="M58 60h244" opacity="0.55" />
			{["Scope", "Design", "Details", "Wrap up"].map((step, i) => (
				<g key={step}>
					<circle cx={58 + i * 81} cy="60" r="20" fill="#0d2136" />
					<circle cx={58 + i * 81} cy="60" r="20" {...(i === 3 ? strong : fill)} />
					<Label x={58 + i * 81} y={64}>{i + 1}</Label>
					<Label x={58 + i * 81} y={106}>{step}</Label>
				</g>
			))}
		</>
	);
}

// Some requests pass, the extra ones get a 429
function RateLimiter() {
	return (
		<>
			{[40, 63, 87, 110].map((y) => (
				<Arrow key={y} x={45} y={y} length={70} />
			))}
			<rect x="135" y="25" width="26" height="100" rx="5" {...strong} />
			<Arrow x={180} y={51} length={70} />
			<Label x={286} y={55}>200 OK</Label>
			<path d="M180 99h48M236 92l14 14M250 92l-14 14" />
			<Label x={286} y={103}>429</Label>
		</>
	);
}

// Servers and keys on a ring
function HashRing() {
	return (
		<>
			<circle cx="180" cy="75" r="50" />
			{[[180, 25], [230, 75], [180, 125], [130, 75]].map(([x, y]) => (
				<g key={`${x}-${y}`}>
					<circle cx={x} cy={y} r="13" fill="#0d2136" />
					<circle cx={x} cy={y} r="13" {...strong} />
				</g>
			))}
			{[[215, 40], [145, 40], [215, 110], [138, 103], [198, 122]].map(([x, y]) => (
				<circle key={`${x}-${y}`} cx={x} cy={y} r="4" {...solid} />
			))}
		</>
	);
}

function KeyValue() {
	return (
		<>
			{["name", "city", "plan"].map((key, i) => (
				<g key={key}>
					<Box x={65} y={18 + i * 40} width={80} height={32} label={key} />
					<Arrow x={156} y={34 + i * 40} length={34} />
					<Box
						x={201}
						y={18 + i * 40}
						width={94}
						height={32}
						label={["Asha", "Delhi", "Pro"][i]}
						{...strong}
					/>
				</g>
			))}
		</>
	);
}

// The parts of a sortable 64-bit ID
function UniqueId() {
	return (
		<>
			<Box x={35} y={52} width={136} height={46} label="time" {...strong} />
			<Box x={175} y={52} width={82} height={46} label="machine" />
			<Box x={261} y={52} width={64} height={46} label="count" />
		</>
	);
}

function UrlShortener() {
	return (
		<>
			<Box x={25} y={57} width={166} label="/a/very/long/address" />
			<Arrow x={203} y={75} length={34} />
			<Box x={249} y={57} width={84} label="/a7Kx" {...strong} />
		</>
	);
}

// One page leads to many others
function WebCrawler() {
	const page = (x, y) => (
		<g key={`${x}-${y}`}>
			<rect x={x} y={y} width="34" height="40" rx="4" fill="#0d2136" />
			<rect x={x} y={y} width="34" height="40" rx="4" {...fill} />
			<path d={`M${x + 8} ${y + 12}h18M${x + 8} ${y + 20}h18M${x + 8} ${y + 28}h10`} />
		</g>
	);
	return (
		<>
			<path d="M89 75L180 40L271 32M89 75L180 110L271 118M180 40L271 75" opacity="0.55" />
			{page(72, 55)}
			{page(163, 20)}
			{page(163, 90)}
			{page(254, 8)}
			{page(254, 55)}
			{page(254, 102)}
		</>
	);
}

function Notification() {
	return (
		<>
			<path
				d="M75 94c8-7 9-15 9-27a21 21 0 0 1 42 0c0 12 1 20 9 27z"
				{...strong}
			/>
			<path d="M98 102a8 8 0 0 0 14 0M105 46v-6" />
			<path d="M150 75h30M180 75V33h35M180 75h35M180 75v42h35" opacity="0.55" />
			<Box x={215} y={18} width={80} height={30} label="Push" />
			<Box x={215} y={60} width={80} height={30} label="SMS" />
			<Box x={215} y={102} width={80} height={30} label="Email" />
		</>
	);
}

function NewsFeed() {
	return (
		<>
			{[14, 57, 100].map((y, i) => (
				<g key={y} opacity={1 - i * 0.25}>
					<rect x="95" y={y} width="170" height="36" rx="6" {...fill} />
					<circle cx="116" cy={y + 18} r="9" {...strong} />
					<path d={`M136 ${y + 13}h60M136 ${y + 23}h108`} />
				</g>
			))}
		</>
	);
}

function Chat() {
	return (
		<>
			<path d="M76 24h118a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H92L78 76V64h-2a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10z" {...fill} />
			<path d="M84 38h84M84 50h54" />
			<path d="M166 78h118a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-2v12l-14-12H166a10 10 0 0 1-10-10V88a10 10 0 0 1 10-10z" {...strong} />
			<path d="M176 92h84M176 104h48" />
		</>
	);
}

function Autocomplete() {
	return (
		<>
			<rect x="80" y="16" width="200" height="32" rx="16" {...strong} />
			<circle cx="100" cy="31" r="5" />
			<path d="M104 35l4 4M146 24v16" />
			<Label x={130} y={36}>sys</Label>
			<rect x="80" y="56" width="200" height="78" rx="8" {...fill} />
			<Label x={142} y={77}>system</Label>
			<Label x={167} y={99}>system design</Label>
			<Label x={160} y={121}>system call</Label>
		</>
	);
}

function VideoPlayer() {
	return (
		<>
			<rect x="50" y="20" width="170" height="110" rx="8" {...fill} />
			<path d="M124 52l26 17-26 17z" {...strong} />
			<path d="M64 114h142" opacity="0.4" />
			<path d="M64 114h60" strokeWidth="3" />
			<Box x={240} y={20} width={70} height={30} label="1080p" />
			<Box x={240} y={60} width={70} height={30} label="720p" />
			<Box x={240} y={100} width={70} height={30} label="360p" />
		</>
	);
}

// The same files on every device
function FileSync() {
	return (
		<>
			<path d="M150 74a20 20 0 0 1 2-40 30 30 0 0 1 56-4 22 22 0 0 1 4 44z" {...strong} />
			<path d="M148 84l-34 14M212 84l38 16" strokeDasharray="5 5" />
			<rect x="42" y="82" width="64" height="40" rx="4" {...fill} />
			<path d="M32 130h84" />
			<Phone x={258} y={74} />
		</>
	);
}

function Pin({ x, y }) {
	return (
		<>
			<path d={`M${x} ${y}c-9-13-16-19-16-29a16 16 0 0 1 32 0c0 10-7 16-16 29z`} {...strong} />
			<circle cx={x} cy={y - 29} r="5" />
		</>
	);
}

// Places inside the search radius
function Proximity() {
	return (
		<>
			<circle cx="180" cy="75" r="62" strokeDasharray="5 5" {...fill} />
			<Pin x={180} y={88} />
			{[[142, 50], [218, 58], [150, 104], [212, 108]].map(([x, y]) => (
				<circle key={`${x}-${y}`} cx={x} cy={y} r="5" {...solid} />
			))}
			{[[72, 40], [288, 104], [300, 36], [90, 116]].map(([x, y]) => (
				<circle key={`${x}-${y}`} cx={x} cy={y} r="5" opacity="0.4" />
			))}
		</>
	);
}

function NearbyFriends() {
	return (
		<>
			<circle cx="95" cy="75" r="46" opacity="0.4" />
			<circle cx="265" cy="75" r="46" opacity="0.4" />
			<Person x={95} y={76} />
			<Person x={265} y={76} />
			<path d="M141 75h78" strokeDasharray="5 5" />
			<Label x={180} y={65}>1.2 km</Label>
		</>
	);
}

function MapRoute() {
	return (
		<>
			<path d="M40 56h280M40 114h280M110 12v126M200 12v126M280 12v126" strokeWidth="6" opacity="0.2" />
			<path d="M70 114h130V56h80" strokeWidth="4" />
			<circle cx="70" cy="114" r="8" fill="#0d2136" strokeWidth="3" />
			<Pin x={280} y={56} />
		</>
	);
}

function MessageQueue() {
	return (
		<>
			<Box x={20} y={57} width={76} label="producer" />
			<Arrow x={102} y={75} length={22} />
			{[0, 1, 2, 3].map((i) => (
				<rect key={i} x={132 + i * 25} y="55" width="21" height="40" rx="3" {...(i < 3 ? strong : fill)} />
			))}
			<Arrow x={236} y={75} length={22} />
			<Box x={264} y={57} width={76} label="consumer" />
		</>
	);
}

// A metric crosses its limit
function Metrics() {
	return (
		<>
			<path d="M60 18v112h240" />
			<path d="M60 56h240" strokeDasharray="5 5" opacity="0.55" />
			<path d="M60 108l36-14 34 10 36-26 34 12 40-58 60 34" strokeWidth="2.5" />
			<circle cx="240" cy="32" r="7" fill="#0d2136" />
			<circle cx="240" cy="32" r="7" {...strong} />
			<Label x={274} y={30}>alert</Label>
		</>
	);
}

// Many clicks become one count
function AdClicks() {
	return (
		<>
			<Box x={45} y={35} width={110} height={70} label="Ad" />
			<path d="M128 78l8 34 8-12 14-2z" {...strong} fill="#7db9ee" />
			<Arrow x={175} y={70} length={34} />
			<path d="M225 112h90" />
			<rect x="233" y="82" width="18" height="30" {...fill} />
			<rect x="261" y="60" width="18" height="52" {...fill} />
			<rect x="289" y="34" width="18" height="78" {...strong} />
		</>
	);
}

// Booked days on a calendar
function Calendar() {
	const booked = [3, 4, 5, 11];
	return (
		<>
			<rect x="105" y="20" width="150" height="112" rx="8" {...fill} />
			<path d="M105 46h150M140 12v16M220 12v16" />
			{Array.from({ length: 15 }, (_, i) => (
				<rect
					key={i}
					x={116 + (i % 5) * 27}
					y={54 + Math.floor(i / 5) * 25}
					width="20"
					height="18"
					rx="3"
					{...(booked.includes(i) ? { ...strong, fillOpacity: 0.7 } : { opacity: 0.55 })}
				/>
			))}
		</>
	);
}

function Email() {
	return (
		<>
			<rect x="115" y="32" width="130" height="86" rx="8" {...fill} />
			<path d="M118 38l62 46 62-46M118 113l42-42M242 113l-42-42" />
			<path d="M92 56H62M92 75H46M92 94H62" opacity="0.55" />
		</>
	);
}

function Podium() {
	return (
		<>
			<rect x="95" y="76" width="56" height="52" {...fill} />
			<rect x="152" y="54" width="56" height="74" {...strong} />
			<rect x="209" y="92" width="56" height="36" {...fill} />
			<Label x={123} y={106}>2</Label>
			<Label x={180} y={95}>1</Label>
			<Label x={237} y={114}>3</Label>
			<path d="M180 12l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" {...strong} />
		</>
	);
}

// Any kind of file goes into the bucket
function Bucket() {
	return (
		<>
			<path d="M125 62l12 62a8 8 0 0 0 8 7h70a8 8 0 0 0 8-7l12-62" {...fill} />
			<ellipse cx="180" cy="62" rx="55" ry="11" />
			<rect x="137" y="22" width="24" height="24" rx="3" {...strong} />
			<circle cx="182" cy="28" r="13" {...strong} />
			<path d="M213 20l14 25h-28z" {...strong} />
		</>
	);
}

function Payment() {
	return (
		<>
			<rect x="55" y="36" width="124" height="78" rx="8" {...fill} />
			<path d="M55 58h124" strokeWidth="9" opacity="0.4" strokeLinecap="butt" />
			<path d="M70 94h34M150 94h14" />
			<Arrow x={193} y={75} length={34} />
			<circle cx="272" cy="75" r="30" {...strong} />
			<path d="M259 76l9 9 17-19" strokeWidth="3" />
		</>
	);
}

// What leaves one wallet arrives in the other
function Wallets() {
	const wallet = (x) => (
		<>
			<rect x={x} y="42" width="90" height="62" rx="8" {...fill} />
			<path d={`M${x + 90} 62h-22a11 11 0 0 0 0 22h22`} {...strong} />
			<circle cx={x + 69} cy="73" r="2.5" {...solid} />
		</>
	);
	return (
		<>
			{wallet(45)}
			{wallet(225)}
			<Arrow x={155} y={73} length={50} />
			<Label x={90} y={126}>−100</Label>
			<Label x={270} y={126}>+100</Label>
		</>
	);
}

function Candles() {
	// [x, top of the line, top of the body, height of the body, went up]
	const candles = [
		[75, 72, 84, 30, true],
		[115, 58, 68, 34, true],
		[155, 62, 72, 24, false],
		[195, 40, 50, 38, true],
		[235, 46, 54, 22, false],
		[275, 16, 26, 40, true],
	];
	return candles.map(([x, line, top, height, up]) => (
		<g key={x}>
			<path d={`M${x + 9} ${line}V${top}M${x + 9} ${top + height}v12`} />
			<rect x={x} y={top} width="18" height={height} rx="2" {...(up ? strong : { opacity: 0.7 })} />
		</g>
	));
}

export default {
	"scale-from-zero-to-millions-of-users": ScaleUp,
	"back-of-the-envelope-estimation": Estimation,
	"framework-system-design-interviews": FourSteps,
	"design-a-rate-limiter": RateLimiter,
	"design-consistent-hashing": HashRing,
	"design-a-key-value-store": KeyValue,
	"design-unique-id-generator-distributed-systems": UniqueId,
	"design-a-url-shortener": UrlShortener,
	"design-a-web-crawler": WebCrawler,
	"design-a-notification-system": Notification,
	"design-a-news-feed-system": NewsFeed,
	"design-a-chat-system": Chat,
	"design-a-search-autocomplete-system": Autocomplete,
	"design-youtube": VideoPlayer,
	"design-google-drive": FileSync,
	"proximity-service": Proximity,
	"nearby-friends": NearbyFriends,
	"google-maps": MapRoute,
	"distributed-message-queue": MessageQueue,
	"metrics-monitoring-and-alerting-system": Metrics,
	"ad-click-event-aggregation": AdClicks,
	"hotel-reservation-system": Calendar,
	"distributed-email-service": Email,
	"real-time-gaming-leaderboard": Podium,
	"s3-like-object-storage": Bucket,
	"payment-system": Payment,
	"digital-wallet": Wallets,
	"stock-exchange": Candles,
};
