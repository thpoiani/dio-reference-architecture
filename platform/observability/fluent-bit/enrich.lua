-- Normaliza o nome do serviço e a severidade antes de descartar o campo `log`
-- que o driver fluentd do Docker usa como envelope.
function enrich(tag, timestamp, record)
  local container = record["container_name"]
  if container then
    local name = string.gsub(container, "^/", "")
    name = string.gsub(name, "^dio%-reference%-architecture%-", "")
    name = string.gsub(name, "^dio%-live%d+%-", "")
    name = string.gsub(name, "%-%d+$", "")
    record["service_name"] = name
  end

  -- Preserva o corpo para logs JSON (message), Caddy (msg) e texto puro
  -- (log) antes de o filtro modify remover o envelope do driver.
  if not record["message"] then
    if type(record["log"]) == "string" then
      record["message"] = record["log"]
    elseif type(record["msg"]) == "string" then
      record["message"] = record["msg"]
    elseif type(record["body"]) == "string" then
      record["message"] = record["body"]
    elseif type(record["log"]) == "table" then
      record["message"] = record["log"]["message"] or record["log"]["msg"]
    end
  end

  local level = record["level"] or record["loglevel"]
  if not level and type(record["log"]) == "table" then
    level = record["log"]["level"] or record["log"]["levelname"]
  end
  if level then
    record["severity_text"] = level
  elseif record["service_name"] == "kong" then
    -- O access log do Kong é texto puro; a severidade implícita é info.
    record["severity_text"] = "info"
  end

  -- Caddy usa traceID/spanID; o esquema do OpenObserve espera snake_case.
  if not record["trace_id"] then
    record["trace_id"] = record["traceID"] or record["traceId"]
  end
  if not record["span_id"] then
    record["span_id"] = record["spanID"] or record["spanId"]
  end

  return 1, timestamp, record
end
