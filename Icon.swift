// Run from this directory with `swift Icon.swift`. No application window is needed.
// Draw in 1024-point coordinates, with (0,0) in the top left.
import Foundation
import CoreGraphics
import ImageIO

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let rgb = CGColorSpace(name: CGColorSpace.sRGB)!
typealias P = CGPoint
typealias C = CGColor
func color(_ hex: Int, _ alpha: CGFloat = 1) -> C {
    C(colorSpace: rgb, components: [CGFloat((hex >> 16) & 255)/255,
        CGFloat((hex >> 8) & 255)/255, CGFloat(hex & 255)/255, alpha])!
}

extension CGMutablePath {
    func m(_ x: CGFloat, _ y: CGFloat) { move(to: P(x:x, y:y)) }
    func l(_ x: CGFloat, _ y: CGFloat) { addLine(to: P(x:x,y:y)) }
    func c(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat, _ x: CGFloat, _ y: CGFloat) {
        addCurve(to: P(x:x, y:y), control1: P(x:x1, y:y1), control2: P(x:x2, y:y2))
    }
}
extension CGContext {
    func paint(_ path: CGPath, _ ink: C) {
        setFillColor(ink)
        addPath(path)
        fillPath()
    }
    func line(_ path: CGPath, _ ink: C, _ width: CGFloat) {
        setStrokeColor(ink); setLineWidth(width)
        addPath(path); strokePath()
    }
    func linear(_ colors: [C], _ from: P, _ to: P) {
        let grad = CGGradient(colorsSpace: rgb, colors: colors as CFArray, locations: nil)!
        drawLinearGradient(grad, start: from, end: to, options: [.drawsBeforeStartLocation,.drawsAfterEndLocation])
    }
    func glow(_ x: CGFloat, _ y: CGFloat, _ rx: CGFloat, _ ry: CGFloat, _ h: Int, _ a: CGFloat) {
        saveGState()
        translateBy(x:x, y:y)
        scaleBy(x:rx, y:ry)
        let grad = CGGradient(colorsSpace: rgb, colors: [color(h,a), color(h,a*0.28), color(h,0)] as CFArray, locations: nil)!
        drawRadialGradient(grad, startCenter: .zero, startRadius: 0, endCenter: .zero, endRadius: 1, options: [])
        restoreGState()
    }
    func dot(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ ink: C) {
        setFillColor(ink)
        fillEllipse(in: CGRect(x:x-r,y:y-r,width:2*r,height:2*r))
    }
}
func tile() -> CGPath {
    // Continuous-curvature corners.
    let p = CGMutablePath()
    p.m(512,100)
    p.c(718,100,782,92,851,147)
    p.c(936,215,924,318,924,512)
    p.c(924,718,932,782,877,851)
    p.c(809,936,706,924,512,924)
    p.c(306,924,242,932,173,877)
    p.c(88,809,100,706,100,512)
    p.c(100,306,92,242,147,173)
    p.c(215,88,318,100,512,100)
    p.closeSubpath()
    return p
}

// Sketch at the largest icon size. Each resolution is rasterized separately.
func path(_ draw: (CGMutablePath) -> Void) -> CGPath {
    let p = CGMutablePath()
    draw(p)
    return p
}
func polygon(_ a: CGFloat...) -> CGPath {
    path { p in
        p.m(a[0],a[1])
        for i in stride(from:2, to:a.count, by:2) { p.l(a[i],a[i+1]) }
    }
}

func draw(_ g: CGContext, size: Int) {
    func fill(_ h: Int, _ p: CGPath, _ a: CGFloat = 1) { g.paint(p,color(h,a)) }
    func edge(_ h: Int, _ w: CGFloat, _ p: CGPath, _ a: CGFloat = 1) { g.line(p,color(h,a),w) }
    func gradient(_ p: CGPath, _ h: [Int], _ x: CGFloat, _ y: CGFloat, _ u: CGFloat, _ v: CGFloat) {
        g.saveGState(); g.addPath(p); g.clip()
        g.linear(h.map { color($0) }, P(x:x,y:y),P(x:u,y:v)); g.restoreGState()
    }
    var seed = UInt32(71235)
    func rand() -> CGFloat {
        seed = seed &* 1664525 &+ 1013904223
        return CGFloat(seed >> 8) / 16777216
    }
    let shape = tile()
    let scale = CGFloat(size)/1024
    let detailed = size >= 128
    g.saveGState()
    g.setShadow(offset: CGSize(width:0,height:-11*scale),blur:24*scale,color:color(0x06132B,0.38))
    fill(0x091934,shape)
    g.restoreGState()
    g.saveGState()
    g.addPath(shape)
    g.clip()
    g.setLineCap(.round)
    g.setLineJoin(.round)

    func oval(_ x: CGFloat, _ y: CGFloat, _ a: CGFloat, _ b: CGFloat) -> CGPath {
        CGPath(ellipseIn: CGRect(x:x-a,y:y-b,width:2*a,height:2*b),transform:nil)
    }
    func box(_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ h: CGFloat,_ r: CGFloat) -> CGPath {
        CGPath(roundedRect: CGRect(x:x,y:y,width:w,height:h),cornerWidth:r,cornerHeight:r,transform:nil)
    }
    func shine(_ p:CGPath, _ ink:Int, _ blur:CGFloat, _ opacity:CGFloat) {
        g.saveGState()
        g.setShadow(offset: .zero,blur:blur*scale,color:color(ink,opacity))
        fill(ink,p,opacity)
        g.restoreGState()
    }
    // Dusk with the copper warmth of the dial bouncing off a polished shelf.
    g.linear([color(0x331738),color(0x813A39),color(0xC76A38),color(0x552032),color(0x220F28)],
             P(x:180,y:105),P(x:172,y:930))
    g.glow(651,346,432,322,0xFB8B31,0.71)
    g.glow(510,788,490,186,0xF17026,0.69)
    g.glow(410,816,528,88,0x170C18,0.96)
    if detailed {
        for _ in 0..<109 {
            let x=rand()*830+81, y=rand()*816+88
            g.dot(x,y,rand()*3.3+0.3,color(0xFFF0BC,0.1+0.67*rand()))
        }
        for _ in 0..<48 {
            let x=86+rand()*766, y=806+rand()*125, a=rand()*136+12
            edge(0xFFC36D,rand()*3+0.7,polygon(x,y,x+a,y),rand()*0.31)
        }
    }
    // Telescoping aerial and its concentric waves.
    for (j,r) in [38,71,103].enumerated() {
        let a=CGFloat(r)
        let arc=path {p in p.m(290+a*0.56,209-a*0.83);p.c(290+a*0.89,209-a*0.64,290+a*1.05,209-a*0.30,290+a,209+a*0.04)}
        edge(0xF7C379,11,arc,0.91-CGFloat(j)*0.20)
    }
    let span=polygon(295,199,752,326,733,353,288,216)
    gradient(span,[0x7B4232,0xFFECA4,0xCE8542,0x4D241E],288,202,279,229)
    edge(0xFFDA91,5,polygon(296,203,751,329))
    for f:CGFloat in [0.22,0.48,0.78] {
        let x=295+457*f,y=199+127*f
        edge(0x52261C,9,polygon(x,y,x-6,y+17+f*9))
        edge(0xFFDC8F,4,polygon(x+6,y,x,y+17+f*9))
    }
    gradient(oval(289,206,23,23),[0xFFEFA7,0xE3A254,0x703221],288,184,288,224)
    g.dot(282,197,8,color(0xFFF9D1))
    gradient(box(550,268,99,83,28),[0x532117,0xF1BB73,0xA5643B,0x441B1B],550,271,648,271)
    for x:CGFloat in [240,686] {
        gradient(box(x,763,102,58,15),[0x1C1020,0x6B2A1A,0x211222],x,770,x,819)
    }
    let body=box(155,289,714,503,97)
    g.saveGState()
    g.setShadow(offset:CGSize(width:0,height:-24*scale),blur:42*scale,color:color(0x0D0814,0.92))
    fill(0x220E17,body)
    g.restoreGState()
    gradient(body,[0xFFCF7F,0xA6582A,0x883824,0x602422,0x3B151B],513,291,514,781)
    if detailed {
        g.saveGState();g.addPath(body);g.clip()
        for _ in 0..<147 {
            let x=50+rand()*164, y=295+rand()*496, skew=rand()*30-15
            let p=path {p in p.m(x,y);p.c(x+240,y+skew,x+440,y-skew,x+781,y+1.5*skew)}
            edge(rand()>0.42 ? 0x4E1521:0xFD9534,1.3+rand()*5,p,rand()*0.44)
        }
        g.restoreGState()
    }
    edge(0x421926,10,body)
    edge(0xFFDB8B,5,box(161,296,702,488,90),0.66)
    let inner=box(194,328,636,419,65)
    edge(0x29161D,27,inner)
    edge(0xF7BD69,14,inner)
    gradient(inner,[0x482524,0x2D1920,0x4C261E],481,330,504,746)
    // Illuminated pointer behind reflective tuning glass.
    let dial=box(224,360,576,145,35)
    edge(0x100C19,19,dial)
    edge(0xCA9555,8,dial)
    g.saveGState();g.addPath(dial);g.clip()
    g.linear([color(0xCA5A22),color(0xFFF291),color(0xFFCE52),color(0xF48521),color(0xA33612)],P(x:225,y:362),P(x:225,y:503))
    g.glow(509,420,274,180,0xFFFB9D,0.97)
    edge(0x793A22,5,polygon(251,412,773,412))
    edge(0x793A22,5,polygon(251,447,773,447))
    let count=detailed ? 40:20
    for n in 0...count {
        let x=258+508*CGFloat(n)/CGFloat(count)
        let l:CGFloat = n%5==0 ? 34:(n%2==0 ? 19:12)
        edge(0x793A22,n%5==0 ? 6:3,polygon(x,412,x,412-l))
        edge(0x923420,n%5==0 ? 6:3,polygon(x,447,x,447+l))
    }
    for x:CGFloat in [302,382,461,542,620,700] {
        edge(0x8F3918,8,polygon(x,430,x+21,430))
    }
    fill(0xFB201C,polygon(541,355,590,355,574,379,574,477,591,509,540,509,558,477,558,379))
    edge(0xFFF291,3,polygon(572,376,572,478))
    fill(0xFFFEC6,polygon(235,344,398,340,299,535,139,543),0.33)
    fill(0xFFFEC6,polygon(432,343,472,343,379,537,339,539),0.28)
    fill(0xFFFECC,polygon(708,352,801,342,734,514,641,518),0.28)
    g.restoreGState()
    g.glow(449,424,426,173,0xFF7A07,0.19)
    edge(0xFFE288,4,dial,0.92)
    // Woven speaker fabric behind a brass pin and three slats.
    let cloth=box(224,538,363,178,29)
    edge(0x130E19,17,cloth);edge(0xB67A44,8,cloth)
    gradient(cloth,[0x442626,0x805039,0x50281E],225,536,221,713)
    g.saveGState(); g.addPath(cloth);g.clip()
    if detailed {
        for i in 0..<39 {
            let x=CGFloat(i)*11+210
            edge(0xFFDD8C,4,polygon(x,534,x+3,733),0.71)
            edge(0x110D1E,4,polygon(x+5,534,x+8,733),0.84)
        }
        for i in 0..<25 {
            let y=CGFloat(i)*9+537
            edge(0x180F15,5,polygon(226,y,600,y),0.80)
        }
    }
    for y:CGFloat in [578,626,674] {
        edge(0x1A0F19,22,polygon(218,y+5,591,y+5),0.94)
        gradient(box(207,y-7,415,13,4),[0xFFD078,0xA3592F,0x64211A],216,y-7,216,y+6)
    }
    g.restoreGState()
    let knob=oval(703,625,92,92)
    edge(0x180E19,19,knob)
    gradient(knob,[0xFFE5A0,0xFEC065,0x8C4629,0xF4A14D],682,563,708,721)
    gradient(oval(703,625,78,78),[0x6A3D28,0x241520,0x0C0E1C],723,554,676,706)
    if detailed {
        for n in 0..<32 {
            let a=CGFloat(n)*CGFloat.pi/16
            let r=CGFloat(71)
            edge(0xFCAF47,2.7,polygon(703+r*cos(a),625+r*sin(a),703+61*cos(a),625+61*sin(a)),0.62)
        }
    }
    gradient(oval(703,625,55,55),[0x3C4250,0x101523,0x321723],692,570,715,678)
    edge(0xFFDB89,15,polygon(718,602,741,562))
    edge(0xF7D587,5,oval(703,625,55,55),0.67)
    g.dot(703,625,10,color(0xFFC468))
    g.glow(566,392,96,92,0xFFBA26,0.33)
    edge(0xFFE29C,8,shape,0.18)
    g.restoreGState()
}

func menuIcon() throws {
    var rect = CGRect(x:0,y:0,width:18,height:18)
    guard let g = CGContext(root.appendingPathComponent("Menu.pdf") as CFURL,
                            mediaBox:&rect,nil) else {throw CocoaError(.fileWriteUnknown)}
    g.beginPDFPage(nil)
    g.translateBy(x:0,y:18)
    g.scaleBy(x:1,y:-1)
    g.setFillColor(color(0));g.setLineCap(.round)
    func box(_ x: CGFloat,_ y: CGFloat,_ w: CGFloat,_ h: CGFloat,_ r: CGFloat) -> CGPath {
        CGPath(roundedRect: CGRect(x:x,y:y,width:w,height:h),cornerWidth:r,cornerHeight:r,transform:nil)
    }
    g.line(polygon(2,1.2,14,5.1),color(0),1.55)
    g.dot(2,1.2,1,color(0))
    g.addPath(box(0.5,4.55,17,12.35,2.70))
    g.addPath(box(2.55,6.4,12.9,2.9,0.7))
    g.addPath(box(2.55,11,6.9,1.15,0.56))
    g.addPath(box(2.55,13.65,6.9,1.15,0.56))
    g.addEllipse(in:CGRect(x:11.22,y:10.88,width:4.13,height:4.13))
    g.fillPath(using:.evenOdd)
    g.fill(CGRect(x:10,y:6,width:1.2,height:3.8))
    g.endPDFPage();g.closePDF()
}
// Package each point size at both display scales as a PNG inside the ICNS.
func chunk(_ code: String, _ body: Data) -> Data {
    var result = Data(code.utf8)
    var size = UInt32(body.count + 8).bigEndian
    withUnsafeBytes(of: &size) { result.append(contentsOf: $0) }
    result.append(body)
    return result
}

try menuIcon()
var images = Data()
for (points, normal, retina) in [(16, "icp4", "ic11"), (32, "icp5", "ic12"),
                                (128, "ic07", "ic13"), (256, "ic08", "ic14"),
                                (512, "ic09", "ic10")] {
    for code in [normal, retina] {
        let size = points * (code == retina ? 2 : 1)
        let ctx = CGContext(data:nil,width:size,height:size,bitsPerComponent:8,bytesPerRow:0,
                            space:rgb,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
        ctx.translateBy(x:0,y:CGFloat(size))
        ctx.scaleBy(x:CGFloat(size)/1024,y:-CGFloat(size)/1024)
        draw(ctx,size:size)
        let png = NSMutableData()
        let dest = CGImageDestinationCreateWithData(png,"public.png" as CFString,1,nil)!
        CGImageDestinationAddImage(dest,ctx.makeImage()!,nil)
        precondition(CGImageDestinationFinalize(dest))
        images.append(chunk(code,png as Data))
    }
}
try chunk("icns",images).write(to:root.appendingPathComponent("Shortwave.icns"),options:.atomic)
