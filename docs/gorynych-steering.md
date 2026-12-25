# Experimental steering correlation for Gorynych

This fork uses the [ACP v2 extension points](https://agentclientprotocol.com/protocol/v2/extensibility).
The client offers boolean flags in initialize capabilities._meta and checks
the returned flags in the result's _meta. Each row requires the preceding
flags as well.

| Flag                       | Behavior when both peers opt in                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| gorynych/steeringMessageId | An injected `_session/steering` reply carries the SDK submission UUID under this key in _meta.                                  |
| gorynych/steeringProcessed | The adapter can send `_gorynych/steeringProcessed` with sessionId, messageId (the SDK UUID) and resultId (the SDK result UUID). |
| gorynych/steeringAttempt   | The adapter echoes the request's opaque attempt token in both the injected reply and the processing notification.               |

The token uses the same gorynych/steeringAttempt key in request params._meta,
reply result._meta and notification params._meta. It is a nonzero 32-digit
lowercase hexadecimal value. A missing, invalid or unnegotiated token
leaves the previous behavior intact. A client relying on a token must
require an exact match and retain its own session and route checks.
The token grants no authority to retry. It never enters the SDK prompt.

Only extension submissions tracked in this live session qualify.
The adapter looks for the submission UUID in a requesting status, then a
top-level assistant response with a request ID and a successful completed
result listing that UUID. A result can cover multiple distinct attempts.
A missing notice is inconclusive, including after cancellation, loss of
the connection or eviction from the 64-entry observation window.
History replay cannot regenerate these notices.
