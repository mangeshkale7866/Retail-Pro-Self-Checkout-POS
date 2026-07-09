import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  CartState,
  ConnectionStatus,
  EMPTY_CART,
  InvoiceReceipt,
  PaymentMethod,
  PosMessage,
} from "@/types/pos";

function isErrorPayload(payload: object): payload is { event: "error"; error: string; item_code?: string | null } {
  return "event" in payload && payload.event === "error";
}

function isInvoicePayload(payload: object): payload is InvoiceReceipt {
  return "event" in payload && payload.event === "invoice";
}

function isCartPayload(payload: object): payload is CartState {
  return "event" in payload && payload.event === "cart";
}

export function usePosWebSocket() {
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [invoice, setInvoice] = useState<InvoiceReceipt | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  const socketUrl = useMemo(() => "ws://127.0.0.1:8000/ws/pos", []);

  const sendMessage = useCallback((message: PosMessage) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      setError("Socket is not connected.");
      return;
    }

    socketRef.current.send(JSON.stringify(message));
  }, []);

  useEffect(() => {
    const socket = new WebSocket(socketUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("connected");
      setError(null);
    };

    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data) as object;

      if (isErrorPayload(payload)) {
        setError(payload.item_code ? `${payload.error} (${payload.item_code})` : payload.error);
        return;
      }

      if (isInvoicePayload(payload)) {
        setInvoice(payload);
        setCart(payload.cart);
        setError(null);
        return;
      }

      if (isCartPayload(payload)) {
        setCart(payload);
        setError(null);
      }
    };

    socket.onerror = () => {
      setStatus("error");
      setError("Unable to connect to POS server.");
    };

    socket.onclose = () => {
      setStatus("disconnected");
    };

    return () => {
      socket.close();
    };
  }, [socketUrl]);

  const sendScan = useCallback(
    (itemCode: string) => {
      sendMessage({ action: "scan", item_code: itemCode });
    },
    [sendMessage],
  );

  const clearCart = useCallback(() => {
    sendMessage({ action: "clear_cart" });
    setInvoice(null);
  }, [sendMessage]);

  const completeCheckout = useCallback(
    (paymentMethod: PaymentMethod, amountTendered?: string) => {
      sendMessage({
        action: "checkout",
        payment_method: paymentMethod,
        ...(amountTendered ? { amount_tendered: amountTendered } : {}),
      });
    },
    [sendMessage],
  );

  const dismissInvoice = useCallback(() => {
    setInvoice(null);
  }, []);

  return {
    cart,
    invoice,
    status,
    error,
    sendScan,
    clearCart,
    completeCheckout,
    dismissInvoice,
  };
}
