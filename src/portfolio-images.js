// Widths are the actual pixel widths of the files in assets/images/optimized.
// The original is used at full size when WebP would increase the payload.
const imageData = {
    'portrait1.jpeg': {
        width: 960, height: 1280, smaller: [320, 640], original: true,
        alt: 'Shubham Yadav standing by the water',
    },
    'portrait2.jpeg': { width: 848, height: 477, smaller: [400, 640] },
    'portrait3.jpeg': {
        width: 1052, height: 1488, smaller: [320, 640],
        alt: 'Shubham Yadav in a blazer and striped tie in front of a Bhimtal Campus backdrop',
    },
    'admin-ecom.png': {
        width: 611, height: 423, smaller: [400],
        alt: 'Store admin dashboard with product, order, and user counts',
    },
    'sy-ai-brand.svg': {
        width: 1440, height: 810, smaller: [], original: true,
        alt: 'S.Y. AI branding with the titanium-silver robot on a deep navy background. Your intelligent companion for Recruiter and General AI modes.',
    },
    'sy-ai-showcase.webp': {
        width: 1440, height: 810, smaller: [400, 640, 960],
        alt: 'S.Y. AI promotional illustration with a titanium-silver robot beside a laptop showing the assistant interface',
    },
    'crm-rep.png': {
        width: 735, height: 576, smaller: [], original: true,
        alt: 'CRM analytics dashboard with revenue trends, a sales pipeline, and task completion',
    },
    'eduvaultai_dash_pic.png': {
        width: 1206, height: 607, smaller: [400, 640, 960],
        alt: 'Startup idea validation page with a sample AI validation report',
    },
    'las_dashboard_pic.png': {
        width: 1440, height: 940, smaller: [400, 640, 960],
        alt: 'InduxCRM dashboard showing sales metrics and upcoming events',
    },
    'tenImg.png': {
        width: 624, height: 601, smaller: [400], original: true,
        alt: 'AI tools directory with search, goal filters, and tool cards',
    },
    'webdevportfolio_pic.png': {
        width: 727, height: 478, smaller: [400],
        alt: 'Sky Store homepage with a search bar and product categories',
    },
}

const optimizedUrls = import.meta.glob('./assets/images/optimized/*.webp', {
    eager: true,
    import: 'default',
    query: '?url',
})

// The content uses four of six grid columns from md, then two image/text columns from lg.
export const fullPhotoSizes = 'auto, (min-width: 1024px) min(566px, calc(33.333vw - 37px)), (min-width: 768px) calc(66.667vw - 54px), calc(100vw - 80px)'
export const portraitTileSizes = 'auto, (min-width: 1024px) min(275px, calc(16.667vw - 26px)), (min-width: 768px) calc(33.333vw - 35px), calc(50vw - 48px)'

function originalUrl(filename) {
    return new URL(`./assets/images/${filename}`, import.meta.url).href
}

export function portfolioImage(path, sizes) {
    const filename = path.replace(/^images\//, '')
    const image = imageData[filename]
    if (!image) return { src: originalUrl(filename) }

    const name = filename.slice(0, filename.lastIndexOf('.'))
    const webpUrl = width => optimizedUrls[`./assets/images/optimized/${name}-${width}.webp`]
    const { width, height, smaller, original, alt } = image
    const src = original ? originalUrl(filename) : webpUrl(width)
    if (!smaller.length) return { width, height, alt, src }

    const candidates = smaller.map(width => `${webpUrl(width)} ${width}w`)
    candidates.push(`${src} ${width}w`)
    return { width, height, alt, sizes, srcset: candidates.join(', '), src }
}
