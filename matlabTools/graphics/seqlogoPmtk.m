function varargout = seqlogoPmtk(p, ssCorr)
%% A replacement function for the bioinformatics seqlogo function
% Unlike seqlogo, this only supports nucleotides, i.e. ACGT, not amino acids
%% Input
%
% p        - an nsequences-by-npositions character array of with chars 
%            A,C,T,G, or a profile matrix of the same size.
% 
% ssCorr   - if true, (default), the small sample size correction is 
%            applied. This setting is ignormed, (turned off) if p is a 
%            numeric profile matrix.
%            (see the bioinformatics seqlogo function for details)
%% Output, (optional)
%
% W        - an nsequenes-by-npositions conservation weight matrix as
%            produced by max(conservationWeights(p, ssCorr), 0); 
% 
% h        - bar series handle
%

% This file is from pmtk3.googlecode.com


%% if no input, display a test matrix
if nargin == 0; 
    p = ['cgatacggggtcgaa'
         'caatccgagatcgca'
         'caatccgtgttggga'
         'caatcggcatgcggg'
         'cgagccgcgtacgaa'
         'catacggagcacgaa'
         'taatccgggcatgta'
         'cgagccgagtacaga'
         'ccatccgcgtaagca'
         'ggatacgagatgaca'
        ];
end
if nargin < 2, ssCorr = true; end
%%
% weights can be negative due to small sample size correction
W = max(conservationWeights(p, ssCorr), 0); 
[Wsorted, perm] = sort(W, 1);
%%
fig      = figure('color', 'white');
mainax   = axes('parent', fig);
hold(mainax, 'on');
L       = load('seqlogoLetters.mat');
letters = {L.A, L.C, L.G, L.T};
thresh  = 0.005;    % letters with heights less than this are not printed
nPos    = size(W, 2);
halfW   = 0.44;
h       = [];
for pIdx = 1:nPos
    yBase = 0;
    for i = 1:size(Wsorted, 1)
        dh = Wsorted(i, pIdx);
        if dh < thresh
            yBase = yBase + dh;
            continue;
        end
        j = perm(i, pIdx);
        img = letters{j};
        % Draw letter directly in data coordinates so Octave and MATLAB match cleanly.
        ih = image('parent', mainax, ...
                   'xdata', [pIdx - halfW, pIdx + halfW], ...
                   'ydata', [yBase + dh, yBase], ...
                   'cdata', img);
        h(end+1) = ih; %#ok<AGROW>
        yBase = yBase + dh;
    end
end
set(mainax, 'ydir'       , 'normal'          , ...
            'xlim'       , [0.4, nPos + 0.6] , ...
            'ylim'       , [0, 2]            , ...
            'ytick'      , 0:2               , ...
            'xtick'      , 1:nPos            , ...
            'fontweight' , 'bold'            , ...
            'box'        , 'off'             , ...
            'ticklength' , [0 0]             , ...
            'linewidth'  , 2                 );
xlabel(mainax, 'Sequence Position', 'fontweight', 'bold');
ylabel(mainax, 'Bits', 'fontweight', 'bold');
set(fig, 'currentaxes', mainax); % so that gca returns right axes
%%
varargout = {}; 
if nargout > 0
   varargout = {W, h};  
end
end

function p = imagePosition(ax, Xvert, Yvert)
% Return the axis relative location for the letter, given the vertices
% calcualted by bar().  

gutter = 0.01; % don't rest letters exactly on x-axis: messes up printing
left   = rel2absX(Xvert(1), ax);
right  = rel2absX(Xvert(3), ax);
width  = right - left;
bottom = rel2absY(Yvert(1) + gutter, ax);
top    = rel2absY(Yvert(3) + gutter, ax);
height = top - bottom;
p      = [left, bottom, width, height];
end

function W = conservationWeights(S, ssCorr)
% Compute nucleotide sequence conservation weights
% This function computes the same values as the bioinformatics seqlogo
% function, i.e. 
%
% W = conservationWeights(S);
% C = seqlog(S);
% assert(approxeq(W, C{2}));
% 
% * Only handles nucleotides, i.e. ACTG, not amino acids, unlike seqlogo *
%% Input
%
% S        - an nsequences-by-npositions character array of with chars 
%            A,C,T,G, or a predifined profile matrix of the same size. 
%
% ssCorr   - if true, (default), the small sample size correction is
%            applied. This setting is ignored, (turned off) if S is a 
%            numeric matrix. 
% 
%            (see the bioinformatics seqlogo function for details)
%% Output 
%
% W is an nsequenes-by-npositions conservation weight matrix
%%
K = 4; % ACTG
if isnumeric(S)
    ssCorr = false;
    W = S./max(sum(S));
else
    if nargin < 2, ssCorr = true; end
    S = upper(S);
    [ns, np] = size(S);
    U = unique(S);
    m = length(U);
    W = zeros(m, np); 
    for j=1:m
       W(j, :) = sum(S == U(j));
    end
    W = W/ns;
end
F = W;
F(F == 0) = 1;
Sb = log2(K); 
Sf = -sum(log2(F).*F, 1);
if ssCorr
    E = (K-1)/(2*log(2)*ns);  % small sample correction
else
    E = 0;
end
R = Sb - Sf - E; 
W = bsxfun(@times, W, R); 
end
