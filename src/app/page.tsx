"use client"
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, QrCode, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
// Uses Tailwind + shadcn/ui primitives
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// You'll need: npm i qrcode
import QRCode from "qrcode";

export default function QRGenerator() {
  const [text, setText] = useState("https://example.com");
  const [size, setSize] = useState(256);
  const [margin, setMargin] = useState(2);
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [bg, setBg] = useState("#ffffff");
  const [fg, setFg] = useState("#111827"); // Tailwind gray-900
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const options = useMemo(
    () => ({
      errorCorrectionLevel: level,
      margin,
      color: { dark: fg, light: bg },
      width: size,
      scale: 1,
    }),
    [level, margin, fg, bg, size]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // render QR to canvas
    QRCode.toCanvas(canvas, text || " ", options, (err) => {
      if (err) console.error(err);
    });
  }, [text, options]);

  const onDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `qr-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const onRandomizeColors = () => {
    const rand = () => `#${Math.floor(Math.random()*0xffffff).toString(16).padStart(6, "0")}`;
    setFg("#111827");
    setBg(rand());
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl md:text-2xl">
              <QrCode className="h-6 w-6" />
              Next.js QR Code Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="qrtext">Text / URL</Label>
              <Input
                id="qrtext"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type anything…"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Size (px)</Label>
                <Input
                  type="number"
                  min={128}
                  max={1024}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value) || 256)}
                />
              </div>
              <div className="space-y-2">
                <Label>Margin</Label>
                <Input
                  type="number"
                  min={0}
                  max={16}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value) || 2)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-end">
              <div className="space-y-2">
                <Label>Error correction</Label>
                <Select value={level} onValueChange={(v: any) => setLevel(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L">L (low)</SelectItem>
                    <SelectItem value="M">M (medium)</SelectItem>
                    <SelectItem value="Q">Q (quartile)</SelectItem>
                    <SelectItem value="H">H (high)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3">
                <div className="space-y-2">
                  <Label>Foreground</Label>
                  <input
                    type="color"
                    value={fg}
                    onChange={(e) => setFg(e.target.value)}
                    className="h-10 w-16 rounded-md border"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Background</Label>
                  <input
                    type="color"
                    value={bg}
                    onChange={(e) => setBg(e.target.value)}
                    className="h-10 w-16 rounded-md border"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button onClick={onDownload} className="rounded-2xl">
                <Download className="mr-2 h-4 w-4" /> Download PNG
              </Button>
              <Button variant="secondary" onClick={onRandomizeColors} className="rounded-2xl">
                <RefreshCw className="mr-2 h-4 w-4" /> Random BG
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="flex items-center justify-center p-6 shadow-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl bg-white p-4 shadow-inner"
          >
            <canvas
              ref={canvasRef}
              width={size}
              height={size}
              className="mx-auto block rounded-xl border bg-white"
            />
          </motion.div>
        </Card>
      </div>
    </div>
  );
}
